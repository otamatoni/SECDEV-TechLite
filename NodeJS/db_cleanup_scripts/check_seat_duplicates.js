const mongoose = require('mongoose');
const dbmodel = require('./models/dbmodel');

// Connect to MongoDB
mongoose.connect(dbmodel.mongo_uri)
    .then(() => {
        console.log('Connected to MongoDB');
        findDuplicatesForSeat();
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });

async function findDuplicatesForSeat() {
    try {
        const day = 8;
        const month = 12;
        const year = 2025;
        const seat = 15; // Check seat 15 specifically
        const tier = 3;

        console.log(`\nChecking for duplicates for Tier ${tier}, Seat ${seat} on ${year}-${month}-${day}...\n`);

        let model = dbmodel.tier3_schedModel;

        // Find all documents for this specific seat and date
        const docs = await model.find({
            seats: BigInt(seat),
            day: BigInt(day),
            month: BigInt(month),
            year: BigInt(year)
        }).lean();

        console.log(`Found ${docs.length} timeslot documents for Tier ${tier}, Seat ${seat} on ${year}-${month}-${day}`);
        console.log(`Expected: 48 timeslots (30-minute intervals from 00:00 to 23:30)`);

        if (docs.length > 48) {
            console.log(`\n⚠️  WARNING: Found ${docs.length - 48} duplicate timeslots!\n`);

            // Group by time_start to find duplicates
            const timeMap = new Map();

            for (const doc of docs) {
                const timeKey = `${doc.time_start}`;
                if (!timeMap.has(timeKey)) {
                    timeMap.set(timeKey, []);
                }
                timeMap.get(timeKey).push(doc);
            }

            // Find which times have duplicates
            console.log('Timeslots with duplicates:');
            for (const [time, docList] of timeMap.entries()) {
                if (docList.length > 1) {
                    console.log(`  Time ${time}: ${docList.length} copies`);
                    console.log(`    IDs: ${docList.map(d => d._id).join(', ')}`);
                }
            }

            console.log('\nTo remove duplicates, run the cleanup script.');
        } else {
            console.log('✓ No duplicates found');
        }

        process.exit(0);

    } catch (error) {
        console.error('Error during check:', error);
        process.exit(1);
    }
}
