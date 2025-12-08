/**
 * Logging Utility for Security Events
 * 
 * Provides helper functions to log:
 * - Validation errors
 * - Authentication events (login, logout, lockouts)
 * - Access control failures
 * 
 * All logs are write-once (immutable) for security auditing.
 */

const {
    validationErrorModel,
    authenticationLogModel,
    accessControlFailureModel
} = require('../models/dbmodel');

// Optional: Install geoip-lite for geolocation support
// npm install geoip-lite
let geoip;
try {
    geoip = require('geoip-lite');
} catch (err) {
    console.warn('geoip-lite not installed. Geolocation will be disabled.');
    geoip = null;
}

/**
 * Extract IP address from request
 * Handles various proxy configurations and localhost
 * @param {object} req - Express request object
 * @returns {string} - IP address
 */
function extractIPAddress(req) {
    // Try multiple sources for IP address
    let ip = req.ip ||
        req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        req.headers['x-real-ip'] ||
        req.connection?.remoteAddress ||
        req.socket?.remoteAddress ||
        'unknown';

    // Clean up IPv6 localhost
    if (ip === '::1' || ip === '::ffff:127.0.0.1') {
        ip = '127.0.0.1';
    }

    // Remove IPv6 prefix if present
    ip = ip.replace(/^::ffff:/, '');

    return ip;
}

/**
 * Get geolocation data from IP address
 * @param {string} ip - IP address
 * @returns {object} - { city, country } or { city: null, country: null }
 */
function getGeoLocation(ip) {
    if (!geoip || !ip || ip === 'unknown' || ip === '127.0.0.1' || ip === 'localhost') {
        return { city: null, country: null };
    }

    try {
        // Remove IPv6 prefix if present
        const cleanIp = ip.replace(/^::ffff:/, '');
        const geo = geoip.lookup(cleanIp);

        if (geo) {
            return {
                city: geo.city || null,
                country: geo.country || null
            };
        }
    } catch (err) {
        console.error('Geolocation lookup failed:', err);
    }

    return { city: null, country: null };
}

/**
 * Sanitize request body by removing sensitive fields
 * @param {object} body - Request body object
 * @returns {string|null} - Sanitized JSON string or null
 */
function sanitizeRequestBody(body) {
    if (!body || typeof body !== 'object') return null;

    try {
        const sanitized = { ...body };

        // Remove sensitive fields
        const sensitiveFields = [
            'password',
            'confirm_password',
            'current_password',
            'new_password',
            'confirmPassword',
            'token',
            'secret',
            'api_key',
            'access_token',
            'refresh_token'
        ];

        sensitiveFields.forEach(field => {
            if (sanitized[field]) {
                sanitized[field] = '[REDACTED]';
            }
        });

        // Convert to string and truncate if too long
        const bodyString = JSON.stringify(sanitized);
        return bodyString.length > 1000 ? bodyString.substring(0, 1000) + '...[TRUNCATED]' : bodyString;
    } catch (err) {
        console.error('Failed to sanitize request body:', err);
        return null;
    }
}

/**
 * Extract user info from request/session
 * @param {object} req - Express request object
 * @returns {object} - User information
 */
function extractUserInfo(req) {
    return {
        user_id: req.session?.user?._id || req.user?._id || null,
        username: req.session?.user?.username || req.user?.username || null,
        email: req.session?.user?.email || req.user?.email || null,
        session_id: req.sessionID || null
    };
}

/**
 * Log a validation error
 * 
 * @param {object} req - Express request object
 * @param {string} fieldName - Name of the field that failed validation
 * @param {string} validationType - Type of validation (e.g., 'required', 'format', 'length', 'type', 'range')
 * @param {string} errorMessage - Detailed error message
 * @param {any} submittedValue - The invalid value that was submitted (will be sanitized)
 * @returns {Promise<void>}
 */
async function logValidationError(req, fieldName, validationType, errorMessage, submittedValue = null) {
    try {
        const ip = extractIPAddress(req);
        const geoData = getGeoLocation(ip);
        const userInfo = extractUserInfo(req);

        await validationErrorModel.create({
            timestamp: new Date(),
            user_id: userInfo.user_id,
            username: userInfo.username,
            email: userInfo.email,
            session_id: userInfo.session_id,
            ip_address: ip,
            city: geoData.city,
            country: geoData.country,
            endpoint: req.path || req.url || 'unknown',
            http_method: req.method || 'unknown',
            field_name: fieldName,
            validation_type: validationType,
            submitted_value: submittedValue ? String(submittedValue).substring(0, 200) : null,
            error_message: errorMessage,
            request_body: sanitizeRequestBody(req.body),
            user_agent: req.get('user-agent') || null,
            reviewed: false,
            resolved: false
        });

        console.log(`[VALIDATION_ERROR] ${fieldName} - ${validationType} - User: ${userInfo.username || 'anonymous'}`);
    } catch (err) {
        console.error('Failed to log validation error:', err);
    }
}

/**
 * Log an authentication event
 * 
 * @param {string} eventType - Type of event: 'login_success', 'login_failure', 'logout', 'account_lockout', 'lockout_released'
 * @param {string} username - Username involved in the event
 * @param {object} req - Express request object
 * @param {object} options - Additional options
 * @param {string} options.failureReason - Reason for failure (e.g., 'invalid_password', 'invalid_username', 'account_locked')
 * @param {number} options.consecutiveFailures - Number of consecutive failed attempts
 * @param {Date} options.lockoutUntil - When the account lockout expires
 * @param {string} options.email - User email (if available)
 * @param {string} options.userId - User ID (if available)
 * @returns {Promise<void>}
 */
async function logAuthenticationEvent(eventType, username, req, options = {}) {
    try {
        const ip = extractIPAddress(req);
        const geoData = getGeoLocation(ip);
        const userInfo = extractUserInfo(req);

        await authenticationLogModel.create({
            timestamp: new Date(),
            event_type: eventType,
            user_id: options.userId || userInfo.user_id,
            username: username,
            email: options.email || userInfo.email,
            session_id: userInfo.session_id,
            ip_address: ip,
            city: geoData.city,
            country: geoData.country,
            user_agent: req.get('user-agent') || null,
            failure_reason: options.failureReason || null,
            consecutive_failures: options.consecutiveFailures || 0,
            lockout_until: options.lockoutUntil || null,
            request_body: sanitizeRequestBody(req.body),
            reviewed: false,
            resolved: false
        });

        console.log(`[AUTHENTICATION] ${eventType} - User: ${username} - IP: ${ip}`);
    } catch (err) {
        console.error('Failed to log authentication event:', err);
    }
}

/**
 * Log an access control failure
 * 
 * @param {object} req - Express request object
 * @param {string} attemptedAction - Description of what action was attempted (e.g., 'Access admin panel')
 * @param {string} attemptedResource - Resource/endpoint attempted (e.g., '/admin_panel')
 * @param {string} denialReason - Reason for denial (e.g., 'Insufficient privileges', 'Not authenticated')
 * @param {object} options - Additional options
 * @param {string} options.requiredRole - Role required for the action (e.g., 'admin', 'manager')
 * @param {string} options.userRole - Actual role of the user (e.g., 'user', 'guest')
 * @returns {Promise<void>}
 */
async function logAccessControlFailure(req, attemptedAction, attemptedResource, denialReason, options = {}) {
    try {
        const ip = extractIPAddress(req);
        const geoData = getGeoLocation(ip);
        const userInfo = extractUserInfo(req);

        await accessControlFailureModel.create({
            timestamp: new Date(),
            user_id: userInfo.user_id,
            username: userInfo.username || 'anonymous',
            email: userInfo.email,
            session_id: userInfo.session_id,
            ip_address: ip,
            city: geoData.city,
            country: geoData.country,
            user_agent: req.get('user-agent') || null,
            attempted_action: attemptedAction,
            attempted_resource: attemptedResource,
            http_method: req.method || 'unknown',
            required_role: options.requiredRole || null,
            user_role: options.userRole || (userInfo.user_id ? 'user' : 'guest'),
            denial_reason: denialReason,
            is_authenticated: !!userInfo.user_id,
            request_body: sanitizeRequestBody(req.body),
            reviewed: false,
            resolved: false
        });

        console.log(`[ACCESS_DENIED] ${attemptedAction} - User: ${userInfo.username || 'anonymous'} - Reason: ${denialReason}`);
    } catch (err) {
        console.error('Failed to log access control failure:', err);
    }
}

/**
 * Mark a log entry as reviewed by admin
 * 
 * @param {string} category - Log category: 'validation_error', 'authentication', 'access_control'
 * @param {string} logId - MongoDB ObjectId of the log entry
 * @returns {Promise<void>}
 */
async function markLogAsReviewed(category, logId) {
    try {
        let model;
        switch (category) {
            case 'validation_error':
                model = validationErrorModel;
                break;
            case 'authentication':
                model = authenticationLogModel;
                break;
            case 'access_control':
                model = accessControlFailureModel;
                break;
            default:
                throw new Error(`Invalid category: ${category}`);
        }

        await model.findByIdAndUpdate(logId, { reviewed: true });
        console.log(`[LOG_REVIEWED] Category: ${category}, ID: ${logId}`);
    } catch (err) {
        console.error('Failed to mark log as reviewed:', err);
        throw err;
    }
}

/**
 * Mark a log entry as resolved by admin
 * 
 * @param {string} category - Log category: 'validation_error', 'authentication', 'access_control'
 * @param {string} logId - MongoDB ObjectId of the log entry
 * @returns {Promise<void>}
 */
async function markLogAsResolved(category, logId) {
    try {
        let model;
        switch (category) {
            case 'validation_error':
                model = validationErrorModel;
                break;
            case 'authentication':
                model = authenticationLogModel;
                break;
            case 'access_control':
                model = accessControlFailureModel;
                break;
            default:
                throw new Error(`Invalid category: ${category}`);
        }

        await model.findByIdAndUpdate(logId, { resolved: true, reviewed: true });
        console.log(`[LOG_RESOLVED] Category: ${category}, ID: ${logId}`);
    } catch (err) {
        console.error('Failed to mark log as resolved:', err);
        throw err;
    }
}

// Export all functions
module.exports = {
    logValidationError,
    logAuthenticationEvent,
    logAccessControlFailure,
    markLogAsReviewed,
    markLogAsResolved,
    // Export helper functions for advanced usage
    getGeoLocation,
    sanitizeRequestBody,
    extractUserInfo,
    extractIPAddress
};
