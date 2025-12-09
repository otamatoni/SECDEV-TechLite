//These are some reusable functions used through-out the whole
//project.
function errorFn(err) {
  console.log('Error found. Please trace!');
  console.error(err);
}

function successFn(res) {
  console.log('Database query successful!');
}


//Note on the database URL. There are times that localhost is not
//recogized by the system. In that case, use 127.0.0.1 instead.

const databaseName = "test";
const tier1_schedCollection = "tier1_sched";
const tier2_schedCollection = "tier2_sched";
const tier3_schedCollection = "tier3_sched";
const userInfoCollection = "user_info";
const userReservationsCollection = "user_reservation";
const validationErrorsCollection = "validation_errors";
const authenticationLogsCollection = "authentication_logs";
const accessControlFailuresCollection = "access_control_failures";
//const seatCollection = "seat";
const db_url = "mongodb+srv://jannicaallisonlim:12345@cluster0.pl7w3de.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const mongo_uri = db_url + databaseName;


//Require a MongoDB connection using mongoose. Include the mongoose library
//and feed it the correct url to run MongoDB.
//URL is the database it connects to.
const mongoose = require('mongoose');
// mongoose.connect(db_url+databaseName);

// user-infos collection (contains user information)
const userSchema = new mongoose.Schema({
  username: { type: String },
  email: { type: String },
  display: { type: String, default: "" },
  password: { type: String },
  is_manager: { type: Boolean },
  is_admin: { type: Boolean, default: false },
  img_url: { type: String, default: "" },
  banner_url: { type: String, default: "" },
  bio_msg: { type: String, default: "" },
  // Security fields for account lockout
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  // Security questions for password reset
  securityQuestion1: { type: String },
  securityAnswer1: { type: String }, // Hashed
  securityQuestion2: { type: String },
  securityAnswer2: { type: String }, // Hashed
  // Password history and age tracking
  passwordHistory: { type: [String], default: [] }, // Array of hashed previous passwords
  lastPasswordChange: { type: Date, default: Date.now }, // When password was last changed
    // Last login attempt tracking
    lastLoginAttempt: { type: Date }, // Last time user attempted to login (successful or unsuccessful)
    lastLoginAttemptSuccess: { type: Boolean }, // Whether the last login attempt was successful
    // Previous login attempt tracking (the one before the most recent)
    previousLoginAttempt: { type: Date }, // The login attempt before the most recent one
    previousLoginAttemptSuccess: { type: Boolean } // Whether the previous login attempt was successful
}, { versionKey: false });

const userModel = mongoose.model(userInfoCollection, userSchema);

const userReservationSchema = new mongoose.Schema({
  reserve_time: { type: Date },
  tier: { type: BigInt },
  reserver: { type: mongoose.Schema.Types.ObjectID, ref: userInfoCollection },
  walk_in: { type: Boolean },
  slots: { type: BigInt },
  reserved_for: { type: mongoose.Schema.Types.ObjectID, ref: userInfoCollection, default: null }, // if null, then walk_in
}, { versionKey: false });

const userReservationModel = mongoose.model(userReservationsCollection, userReservationSchema);

// Schema for Schedules of different tier levels
const scheduleSchema = new mongoose.Schema({
  seats: { type: BigInt },
  reservation_id: { type: mongoose.Schema.Types.ObjectID, ref: userReservationsCollection }, //objectID type
  cancelled_by: { type: mongoose.Schema.Types.ObjectID, ref: userInfoCollection },
  time_start: { type: BigInt },
  time_end: { type: BigInt },
  assigned_to: { type: String },
  email: { type: String },
  taken: { type: Boolean },
  month: { type: BigInt },
  day: { type: BigInt },
  year: { type: BigInt }
}, { versionKey: false });

// tier1_scheds collection (contains schedule for tier 1 seats)
const tier1_schedModel = mongoose.model(tier1_schedCollection, scheduleSchema);
// tier2_scheds collection (contains schedule for tier 2 seats)
const tier2_schedModel = mongoose.model(tier2_schedCollection, scheduleSchema);
// tier3_scheds collection (contains schedule for tier 3 seats)
const tier3_schedModel = mongoose.model(tier3_schedCollection, scheduleSchema);

// Logging Schemas - Write-Once (Immutable)

// Validation Error Logs Schema
const validationErrorSchema = new mongoose.Schema({
  timestamp: { type: Date, required: true, default: Date.now, immutable: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: userInfoCollection, default: null, immutable: true },
  username: { type: String, default: null, immutable: true },
  email: { type: String, default: null, immutable: true },
  session_id: { type: String, default: null, immutable: true },
  ip_address: { type: String, required: true, immutable: true },
  city: { type: String, default: null, immutable: true },
  country: { type: String, default: null, immutable: true },
  endpoint: { type: String, required: true, immutable: true },
  http_method: { type: String, required: true, immutable: true },
  field_name: { type: String, required: true, immutable: true },
  validation_type: { type: String, required: true, immutable: true },
  submitted_value: { type: String, default: null, immutable: true },
  error_message: { type: String, required: true, immutable: true },
  request_body: { type: String, default: null, immutable: true },
  user_agent: { type: String, default: null, immutable: true },
  reviewed: { type: Boolean, default: false },
  resolved: { type: Boolean, default: false }
}, {
  versionKey: false,
  timestamps: { createdAt: true, updatedAt: false },
  strict: true
});

const validationErrorModel = mongoose.model(validationErrorsCollection, validationErrorSchema);

// Authentication Logs Schema
const authenticationLogSchema = new mongoose.Schema({
  timestamp: { type: Date, required: true, default: Date.now, immutable: true },
  event_type: { type: String, required: true, enum: ['login_success', 'login_failure', 'logout', 'account_lockout', 'lockout_released'], immutable: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: userInfoCollection, default: null, immutable: true },
  username: { type: String, required: true, immutable: true },
  email: { type: String, default: null, immutable: true },
  session_id: { type: String, default: null, immutable: true },
  ip_address: { type: String, required: true, immutable: true },
  city: { type: String, default: null, immutable: true },
  country: { type: String, default: null, immutable: true },
  user_agent: { type: String, default: null, immutable: true },
  failure_reason: { type: String, default: null, immutable: true },
  consecutive_failures: { type: Number, default: 0, immutable: true },
  lockout_until: { type: Date, default: null, immutable: true },
  request_body: { type: String, default: null, immutable: true },
  reviewed: { type: Boolean, default: false },
  resolved: { type: Boolean, default: false }
}, {
  versionKey: false,
  timestamps: { createdAt: true, updatedAt: false },
  strict: true
});

const authenticationLogModel = mongoose.model(authenticationLogsCollection, authenticationLogSchema);

// Access Control Failure Logs Schema
const accessControlFailureSchema = new mongoose.Schema({
  timestamp: { type: Date, required: true, default: Date.now, immutable: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: userInfoCollection, default: null, immutable: true },
  username: { type: String, required: true, immutable: true },
  email: { type: String, default: null, immutable: true },
  session_id: { type: String, default: null, immutable: true },
  ip_address: { type: String, required: true, immutable: true },
  city: { type: String, default: null, immutable: true },
  country: { type: String, default: null, immutable: true },
  user_agent: { type: String, default: null, immutable: true },
  attempted_action: { type: String, required: true, immutable: true },
  attempted_resource: { type: String, required: true, immutable: true },
  http_method: { type: String, required: true, immutable: true },
  required_role: { type: String, default: null, immutable: true },
  user_role: { type: String, default: null, immutable: true },
  denial_reason: { type: String, required: true, immutable: true },
  is_authenticated: { type: Boolean, required: true, immutable: true },
  request_body: { type: String, default: null, immutable: true },
  reviewed: { type: Boolean, default: false },
  resolved: { type: Boolean, default: false }
}, {
  versionKey: false,
  timestamps: { createdAt: true, updatedAt: false },
  strict: true
});

const accessControlFailureModel = mongoose.model(accessControlFailuresCollection, accessControlFailureSchema);


//to be used in controller
module.exports.db_url = db_url;
module.exports.databaseName = databaseName;
module.exports.errorFn = errorFn;
module.exports.successFn = successFn;
module.exports.tier1_schedModel = tier1_schedModel;
module.exports.tier2_schedModel = tier2_schedModel;
module.exports.tier3_schedModel = tier3_schedModel;
module.exports.userReservationModel = userReservationModel;
module.exports.userModel = userModel;
module.exports.validationErrorModel = validationErrorModel;
module.exports.authenticationLogModel = authenticationLogModel;
module.exports.accessControlFailureModel = accessControlFailureModel;
module.exports.mongo_uri = mongo_uri;
module.exports.mongoose = mongoose;