/**
 * Query Parameter Validation Middleware
 * Validates and sanitizes query parameters to prevent invalid data
 */

const { logValidationError } = require('../utils/logger');

/**
 * Validate tier query parameter
 * Tier must be a number between 1 and 3
 */
function validateTierParam(req, res, next) {
    const tier = req.query.tier;

    // If no tier parameter, allow (it's optional)
    if (!tier) {
        return next();
    }

    // Check if tier is a valid number
    const tierNum = parseInt(tier, 10);

    if (isNaN(tierNum)) {
        // Log validation error
        logValidationError(
            req,
            'tier',
            'type',
            'Tier parameter must be a number',
            tier
        );

        return res.status(400).render('404', {
            layout: 'index',
            title: 'TechLite - Invalid Parameter',
            message: 'Invalid tier parameter. Tier must be a number (1, 2, or 3).'
        });
    }

    // Check if tier is in valid range
    if (tierNum < 1 || tierNum > 3) {
        // Log validation error
        logValidationError(
            req,
            'tier',
            'range',
            'Tier parameter must be between 1 and 3',
            tier
        );

        return res.status(400).render('404', {
            layout: 'index',
            title: 'TechLite - Invalid Parameter',
            message: 'Invalid tier value. Tier must be 1, 2, or 3.'
        });
    }

    // Tier is valid, continue
    next();
}

/**
 * Validate numeric query parameters
 * Generic validator for any numeric parameter
 */
function validateNumericParam(paramName, min = null, max = null) {
    return function (req, res, next) {
        const value = req.query[paramName];

        // If no parameter, allow (it's optional)
        if (!value) {
            return next();
        }

        // Check if value is a valid number
        const numValue = parseInt(value, 10);

        if (isNaN(numValue)) {
            // Log validation error
            logValidationError(
                req,
                paramName,
                'type',
                `${paramName} parameter must be a number`,
                value
            );

            return res.status(400).json({
                error: `Invalid ${paramName} parameter. Must be a number.`
            });
        }

        // Check range if specified
        if (min !== null && numValue < min) {
            logValidationError(
                req,
                paramName,
                'range',
                `${paramName} parameter must be at least ${min}`,
                value
            );

            return res.status(400).json({
                error: `Invalid ${paramName} parameter. Must be at least ${min}.`
            });
        }

        if (max !== null && numValue > max) {
            logValidationError(
                req,
                paramName,
                'range',
                `${paramName} parameter must be at most ${max}`,
                value
            );

            return res.status(400).json({
                error: `Invalid ${paramName} parameter. Must be at most ${max}.`
            });
        }

        // Value is valid, continue
        next();
    };
}

/**
 * Sanitize string query parameters
 * Prevents XSS and injection attacks
 */
function sanitizeStringParams(req, res, next) {
    for (const key in req.query) {
        if (typeof req.query[key] === 'string') {
            const originalValue = req.query[key];

            // Remove potentially dangerous characters
            const sanitized = req.query[key]
                .replace(/[<>\"']/g, '') // Remove HTML/script tags
                .trim()
                .substring(0, 200); // Limit length

            // Log if dangerous characters were removed
            if (originalValue !== sanitized) {
                logValidationError(
                    req,
                    key,
                    'sanitization',
                    `Dangerous characters removed from query parameter '${key}'`,
                    originalValue.substring(0, 50)
                );
            }

            req.query[key] = sanitized;
        }
    }
    next();
}

module.exports = {
    validateTierParam,
    validateNumericParam,
    sanitizeStringParams
};
