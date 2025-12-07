const mongoose = require('mongoose');
const dbmodel = require('./models/dbmodel');

// Connect to MongoDB
mongoose.connect(dbmodel.mongo_uri)
    .then(() => {
        console.log('Connected to MongoDB');
        checkAllTiers();
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });

async function checkAllTiers() {
    try {
        const day = 8;
        const month = 12;
        const year = 2025;

        console.log(`\nChecking all tiers for ${year}-${month}-${day}...\n`);

        for (let tier = 1; tier <= 3; tier++) {
            let model;
            if (tier === 1) model = dbmodel.tier1_schedModel;
            else if (tier === 2) model = dbmodel.tier2_schedModel;
            else model = dbmodel.tier3_schedModel;

            const totalDocs = await model.countDocuments({
                day: BigInt(day),
                month: BigInt(month),
                year: BigInt(year)
            });

            console.log(`Tier ${tier}: ${totalDocs} total timeslots (expected 720 = 15 seats × 48 timeslots)`);

            if (totalDocs !== 720) {
                console.log(`  ⚠️  WARNING: Tier ${tier} has ${totalDocs - 720} extra timeslots!`);
            } else {
                console.log(`  ✓ Correct count`);
            }
        }

        process.exit(0);

    } catch (error) {
        console.error('Error during check:', error);
        process.exit(1);
    }
}
