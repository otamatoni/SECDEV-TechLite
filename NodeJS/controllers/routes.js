function add(server, modules) {
  // establish all module constants
  const dbmodel = modules.dbmodel;
  const bcrypt = modules.bcrypt;
  const saltRounds = modules.saltRounds;
  const mongoose = modules.mongoose;
  const auth = modules.auth;

  const tier1_schedModel = dbmodel.tier1_schedModel;
  const tier2_schedModel = dbmodel.tier2_schedModel;
  const tier3_schedModel = dbmodel.tier3_schedModel;
  const userReservationModel = dbmodel.userReservationModel;
  const userModel = dbmodel.userModel;
  const seatModel = dbmodel.seatModel;
  const db_url = dbmodel.db_url;
  const databaseName = dbmodel.databaseName;
  const errorFn = dbmodel.errorFn;
  const successFn = dbmodel.successFn;

  // Import query validation middleware
  const validateQuery = require('../middleware/validateQuery');

  // ========================================
  // TEST ROUTES - Remove after testing
  // ========================================

  // Test 500 Server Error
  server.get('/test-error-500', function (req, resp, next) {
    const error = new Error('This is a test 500 server error!');
    error.statusCode = 500;
    next(error);
  });

  // Test 400 Bad Request Error
  server.get('/test-error-400', function (req, resp, next) {
    const error = new Error('This is a test 400 validation error!');
    error.statusCode = 400;
    next(error);
  });

  // Test 403 Forbidden Error
  server.get('/test-error-403', function (req, resp, next) {
    const error = new Error('This is a test 403 forbidden error!');
    error.statusCode = 403;
    next(error);
  });

  // Test uncaught exception
  server.get('/test-error-uncaught', function (req, resp, next) {
    // This will throw an error
    const obj = null;
    console.log(obj.property); // Will cause error
  });

  // ========================================
  // END TEST ROUTES
  // ========================================

  server.get('/', function (req, resp) {
    try {
      resp.render('main', {
        layout: 'index',
        title: 'TechLite',
      });
    } catch (error) {
      console.error('Error in GET /:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.get('/main', function (req, resp) {
    try {
      resp.redirect('/');
    } catch (error) {
      console.error('Error in GET /main:', error);
      resp.status(500).send('An error occurred');
    }
  });

  // redirect to toggle login pop-up
  server.get('/create-account-success', function (req, resp) {
    try {
      resp.redirect('/?create_account=success');
    } catch (error) {
      console.error('Error in GET /create-account-success:', error);
      resp.status(500).send('An error occurred');
    }
  });

  // redirect to toggle login pop-up
  server.get('/create-account-success-manager', function (req, resp) {
    try {
      resp.redirect('/profile?create_account=success');
    } catch (error) {
      console.error('Error in GET /create-account-success-manager:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.get('/manage', function (req, resp) {
    try {
      resp.render('manage', {
        layout: 'index',
        title: 'TechLite - Manage Reservations',
      });
    } catch (error) {
      console.error('Error in GET /manage:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.get('/profile', auth.requireAuth, function (req, resp) {
    try {
      resp.render('profile', {
        layout: 'index',
        title: 'TechLite - Profile',
        isManager: req.session.user.is_manager == true,
        isAdmin: req.session.user.is_admin == true,
      });
    } catch (error) {
      console.error('Error in GET /profile:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.get('/reserve', validateQuery.validateTierParam, function (req, resp) {
    try {
      resp.render('reserve', {
        layout: 'index',
        title: 'TechLite - Reserve Your Seat',
        isPreselect: false,
      });
    } catch (error) {
      console.error('Error in GET /reserve:', error);
      resp.status(500).send('An error occurred');
    }
  });


  server.get('/search', function (req, resp) {
    try {
      let isManager;
      if (req.session && req.session.user) {
        isManager = req.session.user.is_manager == true;
      } else {
        isManager = false;
      }

      resp.render('search', {
        layout: 'index',
        title: 'TechLite - Search',
        isManager: isManager,
      });
    } catch (error) {
      console.error('Error in GET /search:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.get('/admin-panel', auth.requireAdmin, function (req, resp) {
    try {
      resp.render('admin_panel', {
        layout: 'index',
        title: 'TechLite - Admin Panel',
        isAdmin: true,
      });
    } catch (error) {
      console.error('Error in GET /admin-panel:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.get('/services', function (req, resp) {
    try {
      resp.render('services', {
        layout: 'index',
        title: 'TechLite - Services',
      });
    } catch (error) {
      console.error('Error in GET /services:', error);
      resp.status(500).send('An error occurred');
    }
  });


}

module.exports.add = add;
