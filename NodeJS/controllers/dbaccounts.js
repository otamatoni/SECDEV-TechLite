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
  const authenticationLogModel = dbmodel.authenticationLogModel;
  const db_url = dbmodel.db_url;
  const databaseName = dbmodel.databaseName;
  const errorFn = dbmodel.errorFn;
  const successFn = dbmodel.successFn;

  // Security Constants
  const MAX_LOGIN_ATTEMPTS = 5;
  const LOCKOUT_DURATION_MS = 1000 * 60 * 30; // 30 minutes
  const MIN_PASSWORD_AGE_MS = 1000 * 60 * 60 * 24; // 24 hours (1 day)
  const MAX_PASSWORD_HISTORY = 10; // Keep last 10 passwords in history

  // Security Questions - Sufficiently random to prevent common answers
  const SECURITY_QUESTIONS = [
    "What was the name of your first pet?",
    "What was the name of the street you grew up on?",
    "What was your mother's maiden name?",
    "What was the make and model of your first car?",
    "What was the name of your elementary school?",
    "What city were you born in?",
    "What was your childhood nickname?",
    "What was the name of your favorite teacher in high school?",
    "What was your favorite food as a child?",
    "What was the name of your best friend in childhood?",
    "What was your first job?",
    "What was the name of the hospital where you were born?",
    "What was your favorite subject in school?",
    "What was the name of your first boss?",
    "What was the model of your first computer?"
  ];

  // Import logging functions
  const { logAuthenticationEvent, logValidationError } = require('../utils/logger');

  // login post request for user log-in, returns user object
  server.post('/login-account', async function (req, resp) {
    try {
      const searchQuery = {
        username: req.body.username,
        password: req.body.password
      };

      // checkLoginDB now returns { user, lockoutInfo, previousLoginAttempt, previousLoginAttemptSuccess }
      const result = await checkLoginDB(searchQuery, req); 
      const { user, lockoutInfo, previousLoginAttempt, previousLoginAttemptSuccess } = result;

      let valid = false;
      if (user) {
        valid = true;
      }

      if (valid) {
        // Construct safe user object for session
        const sessionUser = {
          _id: user._id,
          username: user.username,
          email: user.email,
          display: user.display,
          is_manager: user.is_manager,
          is_admin: user.is_admin,
          img_url: user.img_url,
          banner_url: user.banner_url,
          bio_msg: user.bio_msg
        };

        // check if Remember Me is checked
        console.log('Remember Me: ' + req.body.remember);
        if (req.body.remember) {
          req.session.cookie.expires = 1000 * 60 * 60 * 24 * 14; // 2 weeks
        }
        req.session.user = sessionUser; // session checkpoint, session start
        
        // Log successful login
        await logAuthenticationEvent(
          'login_success',
          sessionUser.username,
          req,
          {
            userId: sessionUser._id,
            email: sessionUser.email
          }
        );

        // Redirect with previous login attempt info if available
        // Note: lastLoginAttempt here is the OLD value (before update), which is the previous attempt
        if (previousLoginAttempt) {
          const previousAttemptDate = new Date(previousLoginAttempt);
          const previousAttemptISO = previousAttemptDate.toISOString();
          const previousAttemptSuccess = previousLoginAttemptSuccess ? 'true' : 'false';
          resp.redirect(`/?login=success&prevAttempt=${encodeURIComponent(previousAttemptISO)}&prevSuccess=${previousAttemptSuccess}`);
        } else {
          resp.redirect('/?login=success');
        }

      } else {
        // Handle lockout case
        if (lockoutInfo && lockoutInfo.isLocked) {
          const remainingMinutes = lockoutInfo.remainingMinutes;
          // Include last login attempt info if available
          if (lastLoginAttempt) {
            const lastAttemptDate = new Date(lastLoginAttempt);
            const lastAttemptISO = lastAttemptDate.toISOString();
            const lastAttemptSuccess = lastLoginAttemptSuccess ? 'true' : 'false';
            resp.redirect(`/?login=locked&minutes=${remainingMinutes}&lastAttempt=${encodeURIComponent(lastAttemptISO)}&lastSuccess=${lastAttemptSuccess}`);
          } else {
            resp.redirect(`/?login=locked&minutes=${remainingMinutes}`);
          }
        } else {
          // Regular login failure
          console.log('Login failed for user:', req.body.username);
          // Include last login attempt info if available
          if (lastLoginAttempt) {
            const lastAttemptDate = new Date(lastLoginAttempt);
            const lastAttemptISO = lastAttemptDate.toISOString();
            const lastAttemptSuccess = lastLoginAttemptSuccess ? 'true' : 'false';
            resp.redirect(`/?login=failed&lastAttempt=${encodeURIComponent(lastAttemptISO)}&lastSuccess=${lastAttemptSuccess}`);
          } else {
            resp.redirect('/?login=failed');
          }
        }
      }
    } catch (error) {
      console.error('Error in POST /login-account:', error);
      resp.redirect('/?login=error');
    }
  });


  // check-login post request for user log-in validation, returns validation boolean
  server.post('/check-login', async function (req, resp) {
    try {
      const searchQuery = {
        username: req.body.username,
        password: req.body.password
      };

      // checkLoginDB now returns { user, lockoutInfo }
      const result = await checkLoginDB(searchQuery, req);
      const { user, lockoutInfo } = result;

      let valid = false;
      let responseData = { valid: false };

      if (user != null) {
        console.log('Obtained Username: ' + user.username);
        valid = true;
        responseData.valid = true;
      } else {
        console.log('No User Found or Access Denied');
        
        // Include lockout information in response
        if (lockoutInfo && lockoutInfo.isLocked) {
          responseData.locked = true;
          responseData.remainingMinutes = lockoutInfo.remainingMinutes;
          responseData.reason = `Account locked. Please try again in ${lockoutInfo.remainingMinutes} minute(s).`;
        } else {
          responseData.reason = 'Invalid Username or Password';
        }
        // Note: Specific failure logs (lockout vs invalid creds) are handled inside checkLoginDB
      }

      resp.send(responseData);
    } catch (error) {
      console.error('Error in POST /check-login:', error);
      resp.status(500).send({ valid: false, reason: 'An error occurred' });
    }
  });

  async function refreshCredentials(username, email) {
    const searchQuery = {
      username: username,
      email: email
    };

    let user = await userModel.findOne(searchQuery).lean();

    if (user != null) {
      console.log('Obtained Username: ' + user.username);
    } else {
      console.log('No User Found');
    }

    return user;
  }

  server.post('/obtain-credentials', async function (req, resp) {
    try {
      let user = req.session.user;

      if (user) {
        user = await refreshCredentials(user.username, user.email);
        // if user is not found, destroy the session
        if (!user) {
          req.session.destroy(function (err) {
            console.log('Session Destroyed');
          });
        }
      }

      console.log("Obtaining credentials...");
      // console.log("User: " + JSON.stringify(user));

      if (user) {
        user = {
          username: user.username,
          email: user.email,
          display: user.display,
          is_manager: user.is_manager,
          is_admin: user.is_admin,
          img_url: user.img_url,
          banner_url: user.banner_url,
          bio_msg: user.bio_msg
        }
        console.log('Obtained Username: ' + user.username);
      } else {
        console.log('No User Found');
      }

      resp.send({ user: user });
    } catch (error) {
      console.error('Error in POST /obtain-credentials:', error);
      resp.status(500).send({ user: null });
    }
  });

  server.post('/log-out', async function (req, resp) {
    try {
      console.log('Logging out...');
      const username = req.session?.user?.username || 'unknown';
      const userId = req.session?.user?._id || null;
      const email = req.session?.user?.email || null;

      // Log logout event before destroying session  
      await logAuthenticationEvent(
        'logout',
        username,
        req,
        {
          userId: userId,
          email: email
        }
      );

      req.session.destroy(function (err) {
        console.log('Session Destroyed');
      });
    } catch (error) {
      console.error('Error in POST /log-out:', error);
      resp.status(500).send('An error occurred');
    }
  });

  // ---------------------------------------------------------------------------
  // SECURITY HELPERS: LOCKOUT LOGIC
  // ---------------------------------------------------------------------------

  async function resetFailedAttempts(user) {
    try {
      if (user.failedLoginAttempts > 0 || user.lockUntil) {
        await userModel.updateOne(
          { _id: user._id },
          {
            $set: { failedLoginAttempts: 0 },
            $unset: { lockUntil: "" }
          }
        );
        console.log(`Reset failed attempts for user: ${user.username}`);
      }
    } catch (error) {
      console.error('Error resetting failed attempts:', error);
    }
  }

  async function incrementFailedAttempts(user, req) {
    try {
      const newAttempts = (user.failedLoginAttempts || 0) + 1;
      let update = { $set: { failedLoginAttempts: newAttempts } };
      let reason = 'invalid_credentials';
      let lockExpires = undefined;

      // Check if attempts exceeded limit
      if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
        const lockUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
        update.$set.lockUntil = lockUntil;
        reason = 'account_locked_out';
        lockExpires = lockUntil.toISOString();
        console.log(`Locking user ${user.username} until ${lockUntil.toISOString()}`);
      }

      await userModel.updateOne({ _id: user._id }, update);
      console.log(`Failed login attempt #${newAttempts} for user: ${user.username}`);

      // Log the failure with the new count
      await logAuthenticationEvent(
        'login_failure',
        user.username,
        req,
        {
          failureReason: reason,
          attempt: newAttempts,
          lockExpires: lockExpires
        }
      );
    } catch (error) {
      console.error('Error incrementing failed attempts:', error);
    }
  }

  // ---------------------------------------------------------------------------
  // HELPER FUNCTION TO GET PREVIOUS LOGIN ATTEMPT FROM AUTHENTICATION LOGS
  // ---------------------------------------------------------------------------

  /**
   * Get the previous login attempt for a username from authentication logs
   * @param {string} username - Username to search for
   * @param {Date} beforeTime - Only find attempts before this time
   * @returns {Object|null} - { timestamp: Date, success: boolean } or null if not found
   */
  async function getPreviousLoginAttemptFromLogs(username, beforeTime) {
    try {
      // Find the most recent login attempt (success or failure) for this username before the given time
      const previousAttempt = await authenticationLogModel
        .findOne({
          username: username,
          event_type: { $in: ['login_success', 'login_failure'] },
          timestamp: { $lt: beforeTime }
        })
        .sort({ timestamp: -1 }) // Most recent first
        .lean();

      if (previousAttempt) {
        return {
          timestamp: previousAttempt.timestamp,
          success: previousAttempt.event_type === 'login_success'
        };
      }
      return null;
    } catch (error) {
      console.error('Error querying authentication logs for previous attempt:', error);
      return null;
    }
  }

  // ---------------------------------------------------------------------------
  // MAIN LOGIN CHECK FUNCTION
  // ---------------------------------------------------------------------------

  /**
   * Check login credentials and return result with lockout information
   * @param {Object} searchQuery - Object with username and password
   * @param {Object} req - Express request object
   * @returns {Object} - { user: userDoc|null, lockoutInfo: { isLocked: boolean, remainingMinutes: number|null, lockUntil: Date|null } }
   */
  async function checkLoginDB(searchQuery, req) { 
    console.log('Checking login credentials...');

    if (typeof searchQuery !== 'object' || searchQuery === null) {
      throw new Error('searchQuery must be an object');
    }
    if (!searchQuery.hasOwnProperty('username') || !searchQuery.hasOwnProperty('password')) {
      throw new Error('searchQuery must have username and password properties');
    }

    // Step 1: Find user by username OR email
    let findUserQuery = {
        $or: [
            { username: searchQuery.username }, 
            { email: searchQuery.username }
        ]
    };

    // We use findOne to get the user document (including password, failedAttempts, lockUntil)
    let userDoc = await userModel.findOne(findUserQuery).lean();

    // Case A: User not found
    if (!userDoc) {
        await logAuthenticationEvent(
          'login_failure',
          searchQuery.username,
          req,
          { failureReason: 'user_not_found' }
        );
        return { user: null, lockoutInfo: { isLocked: false, remainingMinutes: null, lockUntil: null }, lastLoginAttempt: null };
    }

    // Track login attempt (will be updated based on success/failure)
    const loginAttemptTime = new Date();

    // Case B: Check for active lockout
    const now = new Date();
    if (userDoc.lockUntil && userDoc.lockUntil > now) {
        const remainingTimeMs = userDoc.lockUntil - now;
        const remainingMinutes = Math.ceil(remainingTimeMs / 60000); // Minutes
        console.log(`User ${userDoc.username} is locked out. Remaining: ${remainingMinutes} mins.`);
        
        // Query authentication logs to find the previous login attempt for this username
        const previousAttemptFromLogs = await getPreviousLoginAttemptFromLogs(
          userDoc.username, 
          loginAttemptTime
        );
        
        // Track failed login attempt
        await userModel.updateOne(
          { _id: userDoc._id },
          { 
            $set: { 
              lastLoginAttempt: loginAttemptTime,
              lastLoginAttemptSuccess: false
            }
          }
        );
        
        await logAuthenticationEvent(
          'login_failure',
          userDoc.username,
          req,
          {
            failureReason: 'account_locked',
            lockExpires: userDoc.lockUntil.toISOString()
          }
        );
        
        // Use the previous attempt from logs if available, otherwise fall back to userDoc fields
        const displayLoginAttempt = previousAttemptFromLogs 
          ? previousAttemptFromLogs.timestamp 
          : userDoc.lastLoginAttempt;
        const displayLoginAttemptSuccess = previousAttemptFromLogs !== null
          ? previousAttemptFromLogs.success
          : userDoc.lastLoginAttemptSuccess;
        
        return { 
          user: null, 
          lockoutInfo: { 
            isLocked: true, 
            remainingMinutes: remainingMinutes, 
            lockUntil: userDoc.lockUntil 
          },
          lastLoginAttempt: displayLoginAttempt,
          lastLoginAttemptSuccess: displayLoginAttemptSuccess
        };
    }

    // Case C: Validate password
    const match = await bcrypt.compare(searchQuery.password, userDoc.password);

    if (match) {
        // Login SUCCESS
        await resetFailedAttempts(userDoc);
        
        // Query authentication logs to find the previous login attempt for this username
        // This will find the most recent attempt (success or failure) before this successful login
        const previousAttemptFromLogs = await getPreviousLoginAttemptFromLogs(
          userDoc.username, 
          loginAttemptTime
        );
        
        // Use the previous attempt from logs if available, otherwise fall back to userDoc fields
        const displayLoginAttempt = previousAttemptFromLogs 
          ? previousAttemptFromLogs.timestamp 
          : userDoc.lastLoginAttempt;
        const displayLoginAttemptSuccess = previousAttemptFromLogs !== null
          ? previousAttemptFromLogs.success
          : userDoc.lastLoginAttemptSuccess;
        
        // Get previous login attempt info (to return it)
        const previousLoginAttempt = userDoc.previousLoginAttempt;
        const previousLoginAttemptSuccess = userDoc.previousLoginAttemptSuccess;
        
        // Update: move current lastLoginAttempt to previousLoginAttempt, then set new lastLoginAttempt
        await userModel.updateOne(
          { _id: userDoc._id },
          { 
            $set: { 
              previousLoginAttempt: lastLoginAttempt,
              previousLoginAttemptSuccess: lastLoginAttemptSuccess,
              lastLoginAttempt: loginAttemptTime,
              lastLoginAttemptSuccess: true
            }
          }
        );
        
        return { 
          user: userDoc, 
          lockoutInfo: { isLocked: false, remainingMinutes: null, lockUntil: null },
          lastLoginAttempt: displayLoginAttempt,
          lastLoginAttemptSuccess: displayLoginAttemptSuccess
        };
    } else {
        // Login FAILURE (Invalid Password)
        // Query authentication logs to find the previous login attempt for this username
        // This will find the most recent attempt (success or failure) before this failed login
        const previousAttemptFromLogs = await getPreviousLoginAttemptFromLogs(
          userDoc.username, 
          loginAttemptTime
        );
        
        await incrementFailedAttempts(userDoc, req);
        
        // Use the previous attempt from logs if available, otherwise fall back to userDoc fields
        const displayLoginAttempt = previousAttemptFromLogs 
          ? previousAttemptFromLogs.timestamp 
          : userDoc.lastLoginAttempt;
        const displayLoginAttemptSuccess = previousAttemptFromLogs !== null
          ? previousAttemptFromLogs.success
          : userDoc.lastLoginAttemptSuccess;
        
        // Track failed login attempt
        await userModel.updateOne(
          { _id: userDoc._id },
          { 
            $set: { 
              previousLoginAttempt: lastLoginAttempt,
              previousLoginAttemptSuccess: lastLoginAttemptSuccess,
              lastLoginAttempt: loginAttemptTime,
              lastLoginAttemptSuccess: false
            }
          }
        );
        
        // Check if account was just locked
        const updatedUser = await userModel.findOne(findUserQuery).lean();
        let lockoutInfo = { isLocked: false, remainingMinutes: null, lockUntil: null };
        
        if (updatedUser && updatedUser.lockUntil && updatedUser.lockUntil > now) {
          const remainingTimeMs = updatedUser.lockUntil - now;
          const remainingMinutes = Math.ceil(remainingTimeMs / 60000);
          lockoutInfo = {
            isLocked: true,
            remainingMinutes: remainingMinutes,
            lockUntil: updatedUser.lockUntil
          };
        }
        
        return { user: null, lockoutInfo: lockoutInfo, lastLoginAttempt: displayLoginAttempt, lastLoginAttemptSuccess: displayLoginAttemptSuccess };
    }
  }

  // ---------------------------------------------------------------------------
  // ACCOUNT CREATION & MANAGEMENT
  // ---------------------------------------------------------------------------

  async function createUserDB(data) {
    let username = data.username;
    let email = data.email;
    let password = data.password;
    let display = data.display;
    let is_manager = data.is_manager;
    let is_admin = data.is_admin || false;
    let securityQuestion1 = data.securityQuestion1;
    let securityAnswer1 = data.securityAnswer1;
    let securityQuestion2 = data.securityQuestion2;
    let securityAnswer2 = data.securityAnswer2;
    let reason = "Account creation error";

    // check if username already exists
    let user_data = await userModel.findOne({ username: username }).lean();
    if (user_data != null) {
      console.log('Create Account------Username already exists');
      return "Username already exists";
    }

    // check if email already exists
    user_data = await userModel.findOne({ email: email }).lean();
    if (user_data != null) {
      return "Email already exists";
    }

    // Validate security questions
    if (!securityQuestion1 || !securityAnswer1 || !securityQuestion2 || !securityAnswer2) {
      return "Security questions and answers are required";
    }

    if (securityQuestion1 === securityQuestion2) {
      return "Security questions must be different";
    }

    if (!SECURITY_QUESTIONS.includes(securityQuestion1) || !SECURITY_QUESTIONS.includes(securityQuestion2)) {
      return "Invalid security question selected";
    }

    // hash the password
    let encrypted_pass = await new Promise((resolve, reject) => {
      bcrypt.hash(password, saltRounds, function (err, hash) {
        if (err) reject(err);
        else resolve(hash);
      });
    });

    // hash security answers
    let encrypted_answer1 = await new Promise((resolve, reject) => {
      bcrypt.hash(securityAnswer1.trim().toLowerCase(), saltRounds, function (err, hash) {
        if (err) reject(err);
        else resolve(hash);
      });
    });

    let encrypted_answer2 = await new Promise((resolve, reject) => {
      bcrypt.hash(securityAnswer2.trim().toLowerCase(), saltRounds, function (err, hash) {
        if (err) reject(err);
        else resolve(hash);
      });
    });

    // create new user
    let newUser = new userModel({
      username: username,
      email: email,
      display: display,
      password: encrypted_pass,
      is_manager: is_manager,
      is_admin: is_admin,
      failedLoginAttempts: 0, // Initialize attempt counter
      securityQuestion1: securityQuestion1,
      securityAnswer1: encrypted_answer1,
      securityQuestion2: securityQuestion2,
      securityAnswer2: encrypted_answer2,
      passwordHistory: [], // Initialize empty password history
      lastPasswordChange: new Date() // Set initial password change date
    });

    try {
      await newUser.save();
      reason = null;
    } catch (error) {
      errorFn(error);
    }

    return reason;
  }

  // check creation of new account
  server.post('/create-account', async function (req, resp) { 
    try {
      let data = req.body;
      data = {
        username: data.username.trim(),
        email: data.email.trim(),
        display: data.display.trim(),
        password: data.password.trim(),
        confirmPassword: data.confirmPassword.trim(),
        is_manager: data.is_manager,
        securityQuestion1: data.securityQuestion1,
        securityAnswer1: data.securityAnswer1 ? data.securityAnswer1.trim() : '',
        securityQuestion2: data.securityQuestion2,
        securityAnswer2: data.securityAnswer2 ? data.securityAnswer2.trim() : ''
      }

      let reason = validateCreateUserDB(data, req);
      console.log('create-account Reason: ' + reason);
      if (!reason) {
        reason = await createUserDB(data);
        console.log('create-account Reason: ' + reason);
        if (!reason) {
          resp.send({ valid: true, reason: "Account creation successful" });
        } else {
          // Log database-level validation errors
          if (reason.includes('already exists')) {
            if (reason.includes('Username')) {
              logValidationError(req, 'username', 'uniqueness', 'Username already exists', data.username);
            } else if (reason.includes('Email')) {
              logValidationError(req, 'email', 'uniqueness', 'Email already exists', data.email);
            }
          }
          resp.send({ valid: false, reason: "Error: " + reason });
        }
      } else {
        resp.send({ valid: false, reason: "Error: " + reason });
      }
    } catch (error) {
      console.error('Error in POST /create-account:', error);
      resp.status(500).send({ valid: false, reason: 'An error occurred' });
    }
  });

  // create admin or manager account (admin only)
  server.post('/create-admin-account', auth.requireAdmin, async function (req, resp) {
    try {
      console.log('Creating admin/manager account...');

      let data = req.body;
      data = {
        username: data.username.trim(),
        email: data.email.trim(),
        display: data.display.trim(),
        password: data.password.trim(),
        confirmPassword: data.confirmPassword.trim(),
        is_manager: data.is_manager || false,
        is_admin: data.is_admin || false,
        securityQuestion1: data.securityQuestion1,
        securityAnswer1: data.securityAnswer1 ? data.securityAnswer1.trim() : '',
        securityQuestion2: data.securityQuestion2,
        securityAnswer2: data.securityAnswer2 ? data.securityAnswer2.trim() : ''
      }

      let reason = validateCreateUserDB(data, req);
      console.log('create-admin-account Reason: ' + reason);
      if (!reason) {
        reason = await createUserDB(data); 
        console.log('create-admin-account Reason: ' + reason);
        if (!reason) {
          resp.send({ valid: true, reason: "Account created successfully" });
        } else {
          // Log database-level validation errors
          if (reason.includes('already exists')) {
            if (reason.includes('Username')) {
              logValidationError(req, 'username', 'uniqueness', 'Username already exists', data.username);
            } else if (reason.includes('Email')) {
              logValidationError(req, 'email', 'uniqueness', 'Email already exists', data.email);
            }
          }
          resp.send({ valid: false, reason: "Error: " + reason });
        }
      } else {
        resp.send({ valid: false, reason: "Error: " + reason });
      }
    } catch (error) {
      console.error('Error in POST /create-admin-account:', error);
      resp.status(500).send({ valid: false, reason: 'An error occurred' });
    }
  });

  function validateCreateUserDB(data, req) {
    let username = data.username;
    let email = data.email;
    let password = data.password;
    let confirmPassword = data.confirmPassword;
    let securityQuestion1 = data.securityQuestion1;
    let securityAnswer1 = data.securityAnswer1;
    let securityQuestion2 = data.securityQuestion2;
    let securityAnswer2 = data.securityAnswer2;

    // Required field validation
    if (username == "" || email == "" || password == "" || confirmPassword == "") {
      const missingFields = [];
      if (username == "") missingFields.push('username');
      if (email == "") missingFields.push('email');
      if (password == "") missingFields.push('password');
      if (confirmPassword == "") missingFields.push('confirmPassword');
      
      if (req) {
        missingFields.forEach(field => {
          logValidationError(req, field, 'required', `Field ${field} is required`, data[field] || '');
        });
      }
      return "All fields must be filled out";
    }

    // Security questions validation
    if (!securityQuestion1 || !securityAnswer1 || !securityQuestion2 || !securityAnswer2) {
      const missingFields = [];
      if (!securityQuestion1) missingFields.push('securityQuestion1');
      if (!securityAnswer1) missingFields.push('securityAnswer1');
      if (!securityQuestion2) missingFields.push('securityQuestion2');
      if (!securityAnswer2) missingFields.push('securityAnswer2');
      
      if (req) {
        missingFields.forEach(field => {
          logValidationError(req, field, 'required', `Security question/answer ${field} is required`, '');
        });
      }
      return "Security questions and answers are required";
    }

    // Username format validation
    let usernameRegex = /^[a-zA-Z_][a-zA-Z0-9_]{1,64}$/;
    if (!usernameRegex.test(username)) {
      if (req) {
        logValidationError(req, 'username', 'format', 'Username must only contain letters, numbers, and underscores, and must start with a letter or underscore. Maximum length is 64 characters.', username);
      }
      return "Username must only contain letters, numbers, and underscores, and must start with a letter or underscore. Maximum length is 64 characters.";
    }

    // Email format validation
    let emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(email)) {
      if (req) {
        logValidationError(req, 'email', 'format', 'Invalid email format', email);
      }
      return "Invalid email format";
    }

    // Password match validation
    if (password != confirmPassword) {
      if (req) {
        logValidationError(req, 'confirmPassword', 'match', 'Passwords do not match', '[REDACTED]');
      }
      return "Passwords do not match";
    }

    // Password format validation
    let passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/;
    if (!passwordRegex.test(password)) {
      if (req) {
        // Check specific password requirements
        let errorDetails = [];
        if (password.length < 8) errorDetails.push('too short (minimum 8 characters)');
        if (password.length > 64) errorDetails.push('too long (maximum 64 characters)');
        if (!/[a-z]/.test(password)) errorDetails.push('missing lowercase letter');
        if (!/[A-Z]/.test(password)) errorDetails.push('missing uppercase letter');
        if (!/\d/.test(password)) errorDetails.push('missing numeric character');
        if (!/[@$!%*?&]/.test(password)) errorDetails.push('missing special character');
        if (!/^[A-Za-z\d@$!%*?&]+$/.test(password)) errorDetails.push('contains invalid characters');
        
        logValidationError(req, 'password', 'format', `Password validation failed: ${errorDetails.join(', ')}`, '[REDACTED]');
      }
      return "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 numeric, and 1 special character. Maximum length is 64 characters.";
    }

    // Security questions uniqueness validation
    if (securityQuestion1 === securityQuestion2) {
      if (req) {
        logValidationError(req, 'securityQuestion2', 'uniqueness', 'Security questions must be different', securityQuestion2);
      }
      return "Security questions must be different";
    }

    // Security answer length validation
    if (securityAnswer1.length < 2 || securityAnswer2.length < 2) {
      if (req) {
        if (securityAnswer1.length < 2) {
          logValidationError(req, 'securityAnswer1', 'length', `Security answer too short (${securityAnswer1.length} characters, minimum 2 required)`, '[REDACTED]');
        }
        if (securityAnswer2.length < 2) {
          logValidationError(req, 'securityAnswer2', 'length', `Security answer too short (${securityAnswer2.length} characters, minimum 2 required)`, '[REDACTED]');
        }
      }
      return "Security answers must be at least 2 characters long";
    }

    if (securityAnswer1.length > 255 || securityAnswer2.length > 255) {
      if (req) {
        if (securityAnswer1.length > 255) {
          logValidationError(req, 'securityAnswer1', 'length', `Security answer too long (${securityAnswer1.length} characters, maximum 255 allowed)`, '[REDACTED]');
        }
        if (securityAnswer2.length > 255) {
          logValidationError(req, 'securityAnswer2', 'length', `Security answer too long (${securityAnswer2.length} characters, maximum 255 allowed)`, '[REDACTED]');
        }
      }
      return "Security answers must be at most 255 characters long";
    }

    return null; 
  }

  //delete-account from profile
  server.post('/delete-account', async function (req, resp) {
    try {
      let valid = false;
      if (req.session.user.username == req.body.username) {
        const searchQuery = { 
          username: req.body.username,
          password: req.body.password
        };

        // checkLoginDB now returns { user, lockoutInfo }
        const result = await checkLoginDB(searchQuery, req);
        const { user } = result;

        if (user) {
          valid = true;
        }

        if (valid) {
          req.session.destroy(function (err) {
            deleteAccountDB(user);
            deleteActiveReservations(user);
            resp.render('account_delete', {
              layout: 'index',
              title: 'TechLite - Delete Account',
              prompt: 'Successful',
              message: 'Your account with TechLite has been successfully deleted. Thanks for having us!'
            });
          });
        }
      }

      if (!valid) {
        resp.render('account_delete', {
          layout: 'index',
          title: 'TechLite - Delete Account',
          prompt: 'Failed',
          message: 'Invalid credentials'
        });
      }
    } catch (error) {
      console.error('Error in POST /delete-account:', error);
      resp.status(500).render('account_delete', {
        layout: 'index',
        title: 'TechLite - Delete Account',
        prompt: 'Error',
        message: 'An error occurred'
      });
    }
  });

  server.post('/delete-account-search', async function (req, resp) {
    try {
      let searchQuery = {
        $or: [
          { username: req.body.username },
          { email: req.body.username }
        ]
      };

      userModel.findOne(searchQuery).lean().then(function (user) {
        if (user == null) {
          resp.redirect('/search');
          return;
        }

        if (req.session.user.username == user.username) {
          req.session.destroy(function (err) {
            deleteAccountDB(user);
            deleteActiveReservations(user);
            resp.render('account_delete', {
              layout: 'index',
              title: 'TechLite - Delete Account',
              prompt: 'Successful',
              message: 'Your account with TechLite has been successfully deleted. Thanks for having us!'
            });
          });
        }
        else {
          deleteAccountDB(user);
          deleteActiveReservations(user);
          resp.redirect('/search');
        }

      }).catch(errorFn);
    } catch (error) {
      console.error('Error in POST /delete-account-search:', error);
      resp.status(500).send('An error occurred');
    }
  });

  function deleteAccountDB(user) {
    const user_id = user._id;
    userModel.findOneAndUpdate(
      { _id: user_id },
      {
        $set:
        {
          username: null,
          email: null,
          display: null,
          password: null,
          img_url: null,
          banner_url: null,
          bio_msg: null,
          failedLoginAttempts: 0,
          lockUntil: null
        }
      }
    ).catch(errorFn);
  }

  function deleteActiveReservations(user) {
    let setDate = false;
    let dateYear = 2024;
    let dateMonth = 3;
    let dateDay = 9;
    let dateHour = 1;
    let dateMinute = 25;

    function getCurrentDateTime() {
      let currentDate;
      if (setDate) {
        currentDate = new Date(dateYear, dateMonth - 1, dateDay, dateHour, dateMinute);
      } else {
        currentDate = new Date();
      }
      return currentDate;
    }
    const name = user.username;
    const email = user.email;

    for (let i = 1; i <= 3; i++) {
      let tierModel;
      switch (i) {
        case 1: tierModel = tier1_schedModel; break;
        case 2: tierModel = tier2_schedModel; break;
        case 3: tierModel = tier3_schedModel; break;
      }

      tierModel.find({
        assigned_to: name,
        email: email,
        taken: true,
        cancelled_by: null
      }).lean().then(async function (reservations) {
        let now = getCurrentDateTime();
        let futureReservations = reservations.filter(reservation => {
          let year = reservation.year;
          let month = reservation.month;
          let day = reservation.day;
          let time_start = reservation.time_start;
          let date = new Date(year, month - 1, day, time_start / 100, time_start % 100);
          return date > now;
        });

        for (let i = 0; i < futureReservations.length; i++) {
          let reservation = futureReservations[i];
          let updateQuery = {
            seats: reservation.seats,
            day: reservation.day,
            year: reservation.year,
            month: reservation.month,
            taken: true,
            cancelled_by: null,
            time_start: reservation.time_start
          };

          let updateValues = {
            $set: {
              cancelled_by: user._id,
            }
          };

          await tierModel.updateOne(updateQuery, updateValues).then(function (reservation) {
            console.log('Reservation cancelled successfully');
          }).catch(errorFn);

          let newReserveInstance = {
            seats: reservation.seats,
            reservation_id: null,
            cancelled_by: null,
            time_start: reservation.time_start,
            time_end: reservation.time_end,
            assigned_to: null,
            email: null,
            taken: false,
            month: reservation.month,
            day: reservation.day,
            year: reservation.year
          };

          await tierModel.create(newReserveInstance).then(function () {
            console.log('New reservation created successfully');
          }).catch(errorFn);
        }
      }).catch(errorFn);
    }
  }

  // Helper function to check if password is in history
  async function isPasswordInHistory(newPassword, passwordHistory) {
    if (!passwordHistory || passwordHistory.length === 0) {
      return false;
    }

    for (const oldHash of passwordHistory) {
      const match = await bcrypt.compare(newPassword, oldHash);
      if (match) {
        return true;
      }
    }
    return false;
  }

  // Helper function to check if password is old enough to change
  function canChangePassword(lastPasswordChange) {
    if (!lastPasswordChange) {
      // If no lastPasswordChange date, allow change (for existing users without this field)
      return true;
    }

    const now = new Date();
    const timeSinceChange = now - new Date(lastPasswordChange);
    return timeSinceChange >= MIN_PASSWORD_AGE_MS;
  }

  // Change password endpoint - requires re-authentication (current password)
  // This is a critical operation, so user must re-enter their current password
  server.post('/change-password', async function (req, resp) {
    console.log('Changing password...');

    // Re-authentication: User must provide current password for this critical operation
    if (!req.session || !req.session.user) {
      logValidationError(req, 'session', 'authentication', 'User not authenticated for password change', null);
      return resp.send({ valid: false, reason: "You must be logged in to change your password." });
    }

    const username = req.session.user.username;
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    // Re-authentication check: current password is required
    if (!currentPassword) {
      logValidationError(req, 'currentPassword', 'required', 'Current password is required for re-authentication', null);
      return resp.send({ valid: false, reason: "Current password is required for re-authentication." });
    }

    if (!newPassword || !confirmNewPassword) {
      if (!newPassword) logValidationError(req, 'newPassword', 'required', 'New password is required', null);
      if (!confirmNewPassword) logValidationError(req, 'confirmNewPassword', 'required', 'Confirm password is required', null);
      return resp.send({ valid: false, reason: "New password and confirmation are required." });
    }

    if (newPassword !== confirmNewPassword) {
      logValidationError(req, 'confirmNewPassword', 'match', 'New passwords do not match', '[REDACTED]');
      return resp.send({ valid: false, reason: "New passwords do not match." });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      // Check specific password requirements
      let errorDetails = [];
      if (newPassword.length < 8) errorDetails.push('too short (minimum 8 characters)');
      if (!/[a-z]/.test(newPassword)) errorDetails.push('missing lowercase letter');
      if (!/[A-Z]/.test(newPassword)) errorDetails.push('missing uppercase letter');
      if (!/\d/.test(newPassword)) errorDetails.push('missing numeric character');
      if (!/[@$!%*?&]/.test(newPassword)) errorDetails.push('missing special character');
      if (!/^[A-Za-z\d@$!%*?&]+$/.test(newPassword)) errorDetails.push('contains invalid characters');
      
      logValidationError(req, 'newPassword', 'format', `Password validation failed: ${errorDetails.join(', ')}`, '[REDACTED]');
      return resp.send({
        valid: false,
        reason: "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 numeric, and 1 special character."
      });
    }

    try {
      const user = await userModel.findOne({ username: username }).lean();

      if (!user) {
        console.log(`No user found with username: ${username}`);
        return resp.send({ valid: false, reason: "User not found." });
      }

      // Check if password is old enough to change
      if (!canChangePassword(user.lastPasswordChange)) {
        const lastChange = new Date(user.lastPasswordChange);
        const nextChangeDate = new Date(lastChange.getTime() + MIN_PASSWORD_AGE_MS);
        const hoursRemaining = Math.ceil((nextChangeDate - new Date()) / (1000 * 60 * 60));
        logValidationError(req, 'password', 'age', `Password change attempted too soon. Password must be at least 1 day old. ${hoursRemaining} hour(s) remaining.`, '[REDACTED]');
        return resp.send({ 
          valid: false, 
          reason: `Password must be at least 1 day old before it can be changed. You can change your password in approximately ${hoursRemaining} hour(s).` 
        });
      }

      const match = await bcrypt.compare(currentPassword, user.password);
      if (!match) {
        console.log('Current password is incorrect.');
        logValidationError(req, 'currentPassword', 'authentication', 'Current password is incorrect for password change', '[REDACTED]');
        return resp.send({ valid: false, reason: "Current password is incorrect." });
      }

      // Check if new password matches current password
      if (await bcrypt.compare(newPassword, user.password)) {
        logValidationError(req, 'newPassword', 'uniqueness', 'New password must be different from current password', '[REDACTED]');
        return resp.send({ valid: false, reason: "New password must be different from your current password." });
      }

      // Check if new password is in history
      const passwordHistory = user.passwordHistory || [];
      if (await isPasswordInHistory(newPassword, passwordHistory)) {
        logValidationError(req, 'newPassword', 'reuse', 'Attempted to reuse a previous password', '[REDACTED]');
        return resp.send({ valid: false, reason: "You cannot reuse a previous password. Please choose a different password." });
      }

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password, add old password to history, and update lastPasswordChange
      const updateData = {
        $set: { 
          password: hashedNewPassword,
          lastPasswordChange: new Date()
        },
        $push: { passwordHistory: user.password }
      };

      // Limit password history size
      if (passwordHistory.length >= MAX_PASSWORD_HISTORY) {
        updateData.$pop = { passwordHistory: -1 }; // Remove oldest password
      }

      await userModel.updateOne({ username: username }, updateData);

      console.log('Password updated successfully for user:', username);
      resp.send({ valid: true, reason: "Password changed successfully." });

    } catch (error) {
      console.error("Error in changing password:", error);
      resp.send({ valid: false, reason: "An error occurred while changing the password." });
    }
  });

  // ---------------------------------------------------------------------------
  // FORGOT PASSWORD & SECURITY QUESTIONS
  // ---------------------------------------------------------------------------

  // Get security questions for a user (for forgot password)
  server.post('/forgot-password', async function (req, resp) {
    try {
      const { username } = req.body;

      if (!username || username.trim() === '') {
        return resp.send({ valid: false, reason: "Username or email is required" });
      }

      // Find user by username or email
      const findUserQuery = {
        $or: [
          { username: username.trim() },
          { email: username.trim() }
        ]
      };

      const user = await userModel.findOne(findUserQuery).select('username email securityQuestion1 securityQuestion2').lean();

      if (!user) {
        // Don't reveal if user exists or not for security
        return resp.send({ 
          valid: false, 
          reason: "If an account exists with that username or email, security questions will be displayed." 
        });
      }

      // Return security questions (but not answers)
      resp.send({
        valid: true,
        username: user.username,
        email: user.email,
        securityQuestion1: user.securityQuestion1,
        securityQuestion2: user.securityQuestion2
      });

    } catch (error) {
      console.error('Error in POST /forgot-password:', error);
      resp.status(500).send({ valid: false, reason: 'An error occurred' });
    }
  });

  // Verify security answers and reset password
  server.post('/reset-password', async function (req, resp) {
    try {
      const { username, securityAnswer1, securityAnswer2, newPassword, confirmNewPassword } = req.body;

      // Required field validation
      if (!username || !securityAnswer1 || !securityAnswer2 || !newPassword || !confirmNewPassword) {
        const missingFields = [];
        if (!username) missingFields.push('username');
        if (!securityAnswer1) missingFields.push('securityAnswer1');
        if (!securityAnswer2) missingFields.push('securityAnswer2');
        if (!newPassword) missingFields.push('newPassword');
        if (!confirmNewPassword) missingFields.push('confirmNewPassword');
        
        missingFields.forEach(field => {
          logValidationError(req, field, 'required', `Field ${field} is required for password reset`, field.includes('Password') ? '[REDACTED]' : (req.body[field] || ''));
        });
        return resp.send({ valid: false, reason: "All fields are required" });
      }

      // Security answer length validation
      if (securityAnswer1.length < 2 || securityAnswer2.length < 2) {
        if (securityAnswer1.length < 2) {
          logValidationError(req, 'securityAnswer1', 'length', `Security answer too short (${securityAnswer1.length} characters, minimum 2 required)`, '[REDACTED]');
        }
        if (securityAnswer2.length < 2) {
          logValidationError(req, 'securityAnswer2', 'length', `Security answer too short (${securityAnswer2.length} characters, minimum 2 required)`, '[REDACTED]');
        }
        return resp.send({ valid: false, reason: "Security answers must be at least 2 characters long" });
      }

      if (securityAnswer1.length > 255 || securityAnswer2.length > 255) {
        if (securityAnswer1.length > 255) {
          logValidationError(req, 'securityAnswer1', 'length', `Security answer too long (${securityAnswer1.length} characters, maximum 255 allowed)`, '[REDACTED]');
        }
        if (securityAnswer2.length > 255) {
          logValidationError(req, 'securityAnswer2', 'length', `Security answer too long (${securityAnswer2.length} characters, maximum 255 allowed)`, '[REDACTED]');
        }
        return resp.send({ valid: false, reason: "Security answers must be at most 255 characters long" });
      }

      if (newPassword !== confirmNewPassword) {
        logValidationError(req, 'confirmNewPassword', 'match', 'New passwords do not match', '[REDACTED]');
        return resp.send({ valid: false, reason: "New passwords do not match" });
      }

      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,64}$/;
      if (!passwordRegex.test(newPassword)) {
        // Check specific password requirements
        let errorDetails = [];
        if (newPassword.length < 8) errorDetails.push('too short (minimum 8 characters)');
        if (newPassword.length > 64) errorDetails.push('too long (maximum 64 characters)');
        if (!/[a-z]/.test(newPassword)) errorDetails.push('missing lowercase letter');
        if (!/[A-Z]/.test(newPassword)) errorDetails.push('missing uppercase letter');
        if (!/\d/.test(newPassword)) errorDetails.push('missing numeric character');
        if (!/[@$!%*?&]/.test(newPassword)) errorDetails.push('missing special character');
        if (!/^[A-Za-z\d@$!%*?&]+$/.test(newPassword)) errorDetails.push('contains invalid characters');
        
        logValidationError(req, 'newPassword', 'format', `Password validation failed: ${errorDetails.join(', ')}`, '[REDACTED]');
        return resp.send({
          valid: false,
          reason: "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 numeric, and 1 special character. Maximum length is 64 characters."
        });
      }

      // Find user by username or email
      const findUserQuery = {
        $or: [
          { username: username.trim() },
          { email: username.trim() }
        ]
      };

      const user = await userModel.findOne(findUserQuery).lean();

      if (!user) {
        return resp.send({ valid: false, reason: "Invalid username or email" });
      }

      // Verify security answers (case-insensitive, trimmed)
      const answer1Match = await bcrypt.compare(securityAnswer1.trim().toLowerCase(), user.securityAnswer1);
      const answer2Match = await bcrypt.compare(securityAnswer2.trim().toLowerCase(), user.securityAnswer2);

      if (!answer1Match || !answer2Match) {
        // Log failed password reset attempt
        await logAuthenticationEvent(
          'login_failure',
          user.username,
          req,
          { failureReason: 'password_reset_failed_security_questions' }
        );
        return resp.send({ valid: false, reason: "Security answers are incorrect" });
      }

      // Check if new password matches current password
      if (await bcrypt.compare(newPassword, user.password)) {
        logValidationError(req, 'newPassword', 'uniqueness', 'New password must be different from current password', '[REDACTED]');
        return resp.send({ valid: false, reason: "New password must be different from your current password." });
      }

      // Note: Password reuse prevention (checking against history) is only enforced for password changes, not resets
      // This allows users who forgot their password to use a password they remember

      // Hash new password
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

      // Update password, add old password to history, reset failed attempts, and update lastPasswordChange
      const updateData = {
        $set: { 
          password: hashedNewPassword,
          failedLoginAttempts: 0,
          lastPasswordChange: new Date()
        },
        $push: { passwordHistory: user.password },
        $unset: { lockUntil: "" }
      };

      // Limit password history size
      if (passwordHistory.length >= MAX_PASSWORD_HISTORY) {
        updateData.$pop = { passwordHistory: -1 }; // Remove oldest password
      }

      await userModel.updateOne(
        { _id: user._id },
        updateData
      );

      // Log successful password reset
      await logAuthenticationEvent(
        'login_success',
        user.username,
        req,
        {
          userId: user._id,
          email: user.email,
          event_type: 'password_reset_success'
        }
      );

      console.log('Password reset successfully for user:', user.username);
      resp.send({ valid: true, reason: "Password reset successfully. You can now log in with your new password." });

    } catch (error) {
      console.error('Error in POST /reset-password:', error);
      resp.status(500).send({ valid: false, reason: 'An error occurred' });
    }
  });

  // Get available security questions (for account creation)
  server.get('/security-questions', function (req, resp) {
    resp.send({ questions: SECURITY_QUESTIONS });
  });

  server.post('/toggle-role', function (req, resp) {
    try {
      let searchQuery = {
        $or: [
          { username: req.body.username },
          { email: req.body.username }
        ]
      };

      userModel.findOne(searchQuery).lean().then(function (user) {
        if (user == null) {
          resp.redirect('/search');
          return;
        }
        let useris_manager = user.is_manager;
        userModel.updateOne(searchQuery, { is_manager: !useris_manager }).then(function () {
          console.log('Role toggled');
          resp.redirect('/search');
        }).catch(errorFn);
      }).catch(errorFn);
    } catch (error) {
      console.error('Error in POST /toggle-role:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.post('/toggle-admin-role', function (req, resp) {
    try {
      let searchQuery = {
        $or: [
          { username: req.body.username },
          { email: req.body.username }
        ]
      };

      userModel.findOne(searchQuery).lean().then(function (user) {
        if (user == null) {
          resp.redirect('/search');
          return;
        }
        let useris_admin = user.is_admin;
        userModel.updateOne(searchQuery, { is_admin: !useris_admin }).then(function () {
          console.log('Admin role toggled');
          resp.redirect('/search');
        }).catch(errorFn);
      }).catch(errorFn);
    } catch (error) {
      console.error('Error in POST /toggle-admin-role:', error);
      resp.status(500).send('An error occurred');
    }
  });

  server.post('/update-user-role', auth.requireAdmin, function (req, resp) {
    try {
      console.log('Updating user role...');
      console.log('Request body:', req.body);

      const accountId = req.body.accountId;
      const username = req.body.username;
      const is_admin = req.body.is_admin === true || req.body.is_admin === 'true';
      const is_manager = req.body.is_manager === true || req.body.is_manager === 'true';

      console.log(`Updating role for ${username}: is_admin=${is_admin}, is_manager=${is_manager}`);

      if (req.session.user.username === username) {
        return resp.status(403).send({ success: false, message: 'Cannot edit your own role' });
      }

      if (!username) {
        return resp.status(400).send({ success: false, message: 'Username is required' });
      }

      userModel.updateOne(
        { username: username },
        {
          $set: {
            is_admin: is_admin,
            is_manager: is_manager
          }
        }
      ).then(function (result) {
        console.log('Update result:', result);
        if (result.modifiedCount > 0) {
          console.log(`Role updated successfully for ${username}`);
          resp.send({ success: true, message: 'Role updated successfully' });
        } else {
          console.log(`No changes made for ${username}`);
          resp.send({ success: true, message: 'No changes made' });
        }
      }).catch(function (error) {
        console.error('Error updating role:', error);
        resp.status(500).send({ success: false, message: 'Error updating role' });
      });
    } catch (error) {
      console.error('Error in POST /update-user-role:', error);
      resp.status(500).send({ success: false, message: 'An error occurred' });
    }
  });

}

module.exports.add = add;