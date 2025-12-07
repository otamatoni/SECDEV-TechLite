const mongoose = require('mongoose');
const dbmodel = require('./models/dbmodel');

// Connect to MongoDB
mongoose.connect(dbmodel.mongo_uri)
    .then(() => {
        console.log('Connected to MongoDB');
        removeDuplicates();
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });

async function removeDuplicates() {
    try {
        const day = 8;
        const month = 12;
        const year = 2025;

        console.log(`\nSearching for duplicates on ${year}-${month}-${day}...\n`);

        // Process each tier
        for (let tier = 1; tier <= 3; tier++) {
            let model;
            if (tier === 1) model = dbmodel.tier1_schedModel;
            else if (tier === 2) model = dbmodel.tier2_schedModel;
            else model = dbmodel.tier3_schedModel;

            console.log(`\nProcessing Tier ${tier}...`);

            // Check each seat (1-15)
            for (let seat = 1; seat <= 15; seat++) {
                // Find all documents for this seat and date
                const docs = await model.find({
                    seats: BigInt(seat),
                    day: BigInt(day),
                    month: BigInt(month),
                    year: BigInt(year)
                }).lean();

                if (docs.length > 48) {
                    console.log(`  Seat ${seat}: Found ${docs.length} timeslots (expected 48) - removing duplicates...`);

                    // Group documents by time_start
                    const uniqueMap = new Map();
                    const duplicateIds = [];

                    for (const doc of docs) {
                        const key = `${doc.time_start}`;

                        if (!uniqueMap.has(key)) {
                            // Keep the first occurrence
                            uniqueMap.set(key, doc._id);
                        } else {
                            // Mark subsequent occurrences as duplicates
                            duplicateIds.push(doc._id);
                        }
                    }

                    if (duplicateIds.length > 0) {
                        // Delete duplicates
                        const result = await model.deleteMany({
                            _id: { $in: duplicateIds }
                        });

                        console.log(`    ✓ Deleted ${result.deletedCount} duplicate documents`);
                    }
                }
            }

            // Verify the total count after deletion
            const remainingCount = await model.countDocuments({
                day: BigInt(day),
                month: BigInt(month),
                year: BigInt(year)
            });

            console.log(`  Total remaining documents for Tier ${tier}: ${remainingCount} (expected 720 = 15 seats × 48 timeslots)`);
        }

        console.log('\nCleanup complete!');
        process.exit(0);

    } catch (error) {
        console.error('Error during cleanup:', error);
        process.exit(1);
    }
}
