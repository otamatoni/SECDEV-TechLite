//These are some reusable functions used through-out the whole
//project.
function errorFn(err){
    console.log('Error found. Please trace!');
    console.error(err);
}

function successFn(res){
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
//const seatCollection = "seat";
const db_url = "mongodb+srv://jannicaallisonlim:12345@cluster0.pl7w3de.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const mongo_uri = db_url+databaseName;


//Require a MongoDB connection using mongoose. Include the mongoose library
//and feed it the correct url to run MongoDB.
//URL is the database it connects to.
const mongoose = require('mongoose');
// mongoose.connect(db_url+databaseName);

// user-infos collection (contains user information)
const userSchema = new mongoose.Schema({
    username: { type: String },
    email: { type: String },
    display: { type: String, default: ""},
    password: { type: String },
    is_manager: { type: Boolean },
    is_admin: { type: Boolean, default: false },
    img_url: { type: String, default: ""},
    banner_url: { type: String, default: ""},
    bio_msg: { type: String, default: ""}
  },{ versionKey: false });

const userModel = mongoose.model(userInfoCollection, userSchema);

const userReservationSchema = new mongoose.Schema({
  reserve_time: { type: Date },
  tier: { type: BigInt },
  reserver: { type: mongoose.Schema.Types.ObjectID, ref: userInfoCollection },
  walk_in: { type: Boolean },
  slots: { type: BigInt },
  reserved_for: { type: mongoose.Schema.Types.ObjectID, ref: userInfoCollection, default: null }, // if null, then walk_in
},{ versionKey: false });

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
},{ versionKey: false });
  
// tier1_scheds collection (contains schedule for tier 1 seats)
const tier1_schedModel = mongoose.model(tier1_schedCollection, scheduleSchema);
// tier2_scheds collection (contains schedule for tier 2 seats)
const tier2_schedModel = mongoose.model(tier2_schedCollection, scheduleSchema);
// tier3_scheds collection (contains schedule for tier 3 seats)
const tier3_schedModel = mongoose.model(tier3_schedCollection, scheduleSchema);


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
module.exports.mongo_uri = mongo_uri;
module.exports.mongoose = mongoose;
