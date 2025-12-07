# Database Cleanup Scripts

This folder contains utility scripts for cleaning up duplicate timeslot entries in the MongoDB database.

## Scripts

### cleanup_duplicates.js
**Purpose**: Removes duplicate timeslot entries for a specific date across all tiers and seats.

**Usage**:
```bash
node db_cleanup_scripts/cleanup_duplicates.js
```

**What it does**:
- Checks each tier (1-3) and each seat (1-15) for duplicate timeslots
- Removes duplicate entries, keeping only the first occurrence of each timeslot
- Verifies the cleanup was successful

### check_seat_duplicates.js
**Purpose**: Checks for duplicate timeslots for a specific seat on a specific date.

**Usage**:
```bash
node db_cleanup_scripts/check_seat_duplicates.js
```

**What it does**:
- Checks Tier 3, Seat 15 on December 8, 2025 for duplicates
- Reports the number of timeslots found (expected: 48)
- Lists which timeslots have duplicates

**Note**: Edit the script to check different tiers/seats/dates by modifying the variables at the top of the `findDuplicatesForSeat()` function.

### check_all_tiers.js
**Purpose**: Quickly verifies the total timeslot count for all tiers on a specific date.

**Usage**:
```bash
node db_cleanup_scripts/check_all_tiers.js
```

**What it does**:
- Counts total timeslots for each tier on December 8, 2025
- Expected count: 720 per tier (15 seats × 48 timeslots)
- Reports any discrepancies

## When to Use These Scripts

Use these scripts if you notice:
- Duplicate timeslots appearing in the UI
- More than 48 timeslots showing for a single seat
- Errors like "Cannot read properties of undefined (reading 'appendChild')"

## Important Notes

- **Always backup your database before running cleanup scripts**
- These scripts connect to your MongoDB database using the connection string in `models/dbmodel.js`
- The scripts are configured for the "test" database
- After running cleanup, refresh your browser to see the changes
