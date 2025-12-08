/**
 * Authorization Middleware
 * Centralized access control for the application
 */

const { logAccessControlFailure } = require('../utils/logger');

/**
 * Middleware to check if user is authenticated (logged in)
 * @param {Object} req - Express request object
 * @param {Object} resp - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function requireAuth(req, resp, next) {
  if (!req.session || !req.session.user) {
    // Log access control failure
    logAccessControlFailure(
      req,
      `Access protected resource: ${req.path}`,
      req.path,
      'Not authenticated',
      {
        requiredRole: 'authenticated',
        userRole: 'guest'
      }
    );

    // For API requests, return JSON error
    if (req.path.startsWith('/api/') || req.method !== 'GET') {
      return resp.status(401).json({ error: 'Unauthorized: Authentication required' });
    }
    // For page requests, redirect to home
    return resp.redirect('/');
  }
  next();
}

/**
 * Middleware to check if user is an admin
 * @param {Object} req - Express request object
 * @param {Object} resp - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function requireAdmin(req, resp, next) {
  if (!req.session || !req.session.user || !req.session.user.is_admin) {
    console.log('Unauthorized access attempt - Admin required:', req.path);

    // Log access control failure
    logAccessControlFailure(
      req,
      `Access admin resource: ${req.path}`,
      req.path,
      req.session && req.session.user ? 'Insufficient privileges' : 'Not authenticated',
      {
        requiredRole: 'admin',
        userRole: req.session && req.session.user ? 'user' : 'guest'
      }
    );

    // For API requests, return JSON error
    if (req.path.startsWith('/api/') || req.method !== 'GET') {
      return resp.status(403).json({ error: 'Unauthorized: Admin access required' });
    }
    // For page requests, redirect to home
    return resp.status(404).render('404', {
      layout: 'index',
      title: 'TechLite - Page Not Found'
    });
  }
  next();
}

/**
 * Middleware to check if user is a manager (or admin)
 * @param {Object} req - Express request object
 * @param {Object} resp - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function requireManager(req, resp, next) {
  if (!req.session || !req.session.user) {
    // Log access control failure
    logAccessControlFailure(
      req,
      `Access manager resource: ${req.path}`,
      req.path,
      'Not authenticated',
      {
        requiredRole: 'manager',
        userRole: 'guest'
      }
    );

    // For API requests, return JSON error
    if (req.path.startsWith('/api/') || req.method !== 'GET') {
      return resp.status(401).json({ error: 'Unauthorized: Authentication required' });
    }
    return resp.redirect('/');
  }

  // Allow if user is manager or admin
  if (!req.session.user.is_manager && !req.session.user.is_admin) {
    console.log('Unauthorized access attempt - Manager/Admin required:', req.path);

    // Log access control failure
    logAccessControlFailure(
      req,
      `Access manager resource: ${req.path}`,
      req.path,
      'Insufficient privileges',
      {
        requiredRole: 'manager',
        userRole: 'user'
      }
    );

    // For API requests, return JSON error
    if (req.path.startsWith('/api/') || req.method !== 'GET') {
      return resp.status(403).json({ error: 'Unauthorized: Manager or Admin access required' });
    }
    // For page requests, redirect to home
    return resp.redirect('/');
  }
  next();
}

/**
 * Middleware to check if user is either manager or admin (but not regular user)
 * This is different from requireManager as it explicitly requires one of these roles
 * @param {Object} req - Express request object
 * @param {Object} resp - Express response object
 * @param {Function} next - Express next middleware function
 * @returns {void}
 */
function requireManagerOrAdmin(req, resp, next) {
  return requireManager(req, resp, next);
}

/**
 * Helper function to check if user is authenticated (for use in route handlers)
 * @param {Object} req - Express request object
 * @returns {Boolean}
 */
function isAuthenticated(req) {
  return req.session && req.session.user;
}

/**
 * Helper function to check if user is admin (for use in route handlers)
 * @param {Object} req - Express request object
 * @returns {Boolean}
 */
function isAdmin(req) {
  return isAuthenticated(req) && req.session.user.is_admin === true;
}

/**
 * Helper function to check if user is manager (for use in route handlers)
 * @param {Object} req - Express request object
 * @returns {Boolean}
 */
function isManager(req) {
  return isAuthenticated(req) && (req.session.user.is_manager === true || req.session.user.is_admin === true);
}

/**
 * Helper function to get current user from session (for use in route handlers)
 * @param {Object} req - Express request object
 * @returns {Object|null} User object or null if not authenticated
 */
function getCurrentUser(req) {
  if (isAuthenticated(req)) {
    return req.session.user;
  }
  return null;
}

module.exports = {
  requireAuth,
  requireAdmin,
  requireManager,
  requireManagerOrAdmin,
  isAuthenticated,
  isAdmin,
  isManager,
  getCurrentUser
};

