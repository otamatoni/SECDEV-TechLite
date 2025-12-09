/**
 * Error Handling Middleware
 * Centralized error handling for the application
 * Provides consistent error responses and comprehensive logging
 */

const { logValidationError, logAccessControlFailure } = require('../utils/logger');

/**
 * Custom error class for operational errors
 * These are expected errors that we can handle gracefully
 */
class AppError extends Error {
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        this.timestamp = new Date().toISOString();
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Async handler wrapper to catch errors in async route handlers
 * Usage: server.post('/route', asyncHandler(async (req, resp) => {...}))
 * @param {Function} fn - Async route handler function
 * @returns {Function} Wrapped function that catches errors
 */
function asyncHandler(fn) {
    return (req, resp, next) => {
        Promise.resolve(fn(req, resp, next)).catch(next);
    };
}

/**
 * Main error handling middleware
 * This should be added AFTER all routes in app.js
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} resp - Express response object
 * @param {Function} next - Express next middleware function
 */
function errorHandler(err, req, resp, next) {
    // Set default values
    err.statusCode = err.statusCode || 500;
    err.message = err.message || 'Internal Server Error';

    // Log the error with full context
    const errorLog = {
        timestamp: new Date().toISOString(),
        message: err.message,
        statusCode: err.statusCode,
        method: req.method,
        url: req.url,
        path: req.path,
        ip: req.ip,
        userAgent: req.get('user-agent'),
        user: req.session && req.session.user ? req.session.user.username : 'guest',
        isOperational: err.isOperational || false,
        stack: err.stack
    };

    // Log to console with color coding based on severity
    if (err.statusCode >= 500) {
        console.error('SERVER ERROR:', errorLog);
    } else if (err.statusCode >= 400) {
        console.warn('CLIENT ERROR:', errorLog);
    } else {
        console.log('ERROR:', errorLog);
    }

    // Log errors to database based on type
    if (err.statusCode === 404) {
        // 404 errors - log as access control failure (attempted access to non-existent resource)
        logAccessControlFailure(
            req,
            'Access non-existent resource',
            req.originalUrl || req.url,
            `Attempted to access non-existent page or resource: ${req.method} ${req.originalUrl}`,
            {
                requiredRole: null,
                userRole: req.session?.user ? 'authenticated' : 'guest'
            }
        );
    } else if (err.statusCode >= 400 && err.statusCode < 500) {
        // Other client errors (400-499) - log as validation error
        logValidationError(
            req,
            'request',
            'client_error',
            err.message,
            `${req.method} ${req.originalUrl}`
        );
    }

    // Don't send response if headers already sent
    if (resp.headersSent) {
        return next(err);
    }

    // Determine if this is an API request or page request
    // Only treat as API if explicitly requesting JSON or is a non-GET request
    const acceptsHtml = req.accepts('html');
    const acceptsJson = req.accepts('json');
    const isApiRequest = req.path.startsWith('/api/') ||
        (req.method !== 'GET') ||
        (acceptsJson && !acceptsHtml);

    // Development vs Production responses
    const isDevelopment = process.env.NODE_ENV !== 'production';

    if (isApiRequest) {
        // API Request - Send JSON error
        const errorResponse = {
            success: false,
            error: {
                message: err.message,
                statusCode: err.statusCode
            }
        };

        // Include stack trace in development
        if (isDevelopment) {
            errorResponse.error.stack = err.stack;
            errorResponse.error.isOperational = err.isOperational;
        }

        resp.status(err.statusCode).json(errorResponse);
    } else {
        // Page Request - Render error page or redirect
        if (err.statusCode === 404) {
            // 404 errors - render 404 page
            resp.status(404).render('404', {
                layout: 'index',
                title: 'TechLite - Page Not Found'
            });
        } else if (err.statusCode >= 500) {
            // Server errors - render error page
            resp.status(err.statusCode).render('error', {
                layout: 'index',
                title: 'TechLite - Error',
                message: isDevelopment ? err.message : 'An unexpected error occurred',
                statusCode: err.statusCode,
                showDetails: isDevelopment,
                stack: isDevelopment ? err.stack : null
            });
        } else {
            // Client errors (400-499) - redirect to home with flash message
            // Note: Requires express-flash or similar for flash messages
            if (req.session) {
                req.session.errorMessage = err.message;
            }
            resp.redirect('/');
        }
    }
}

/**
 * 404 Not Found handler
 * This should be added BEFORE the error handler in app.js
 * @param {Object} req - Express request object
 * @param {Object} resp - Express response object
 * @param {Function} next - Express next middleware function
 */
function notFoundHandler(req, resp, next) {
    const error = new AppError(`Route not found: ${req.originalUrl}`, 404);
    next(error);
}

/**
 * Helper function to create validation errors
 * @param {String} message - Error message
 * @returns {AppError} Validation error with 400 status
 */
function validationError(message) {
    return new AppError(message, 400);
}

/**
 * Helper function to create authentication errors
 * @param {String} message - Error message
 * @returns {AppError} Authentication error with 401 status
 */
function authenticationError(message = 'Authentication required') {
    return new AppError(message, 401);
}

/**
 * Helper function to create authorization errors
 * @param {String} message - Error message
 * @returns {AppError} Authorization error with 403 status
 */
function authorizationError(message = 'Insufficient permissions') {
    return new AppError(message, 403);
}

/**
 * Helper function to create not found errors
 * @param {String} message - Error message
 * @returns {AppError} Not found error with 404 status
 */
function notFoundError(message = 'Resource not found') {
    return new AppError(message, 404);
}

/**
 * Helper function to create server errors
 * @param {String} message - Error message
 * @returns {AppError} Server error with 500 status
 */
function serverError(message = 'Internal server error') {
    return new AppError(message, 500);
}

module.exports = {
    AppError,
    asyncHandler,
    errorHandler,
    notFoundHandler,
    validationError,
    authenticationError,
    authorizationError,
    notFoundError,
    serverError
};
