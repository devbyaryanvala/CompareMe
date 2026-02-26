/**
 * Migration script: Update Comparison schema from pick-one to ratings system
 * 
 * This drops all existing comparison documents (old schema is incompatible)
 * and recreates the unique index for the new schema.
 */

import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI not found. Make sure .env.local exists.');
    process.exit(1);
}

async function migrate() {
    console.log('🔌 Connecting to MongoDB Atlas...');
    await mongoose.connect(MONGODB_URI!);
    console.log('✅ Connected.\n');

    const db = mongoose.connection.db!;

    // 1. Check if comparisons collection exists
    const collections = await db.listCollections({ name: 'comparisons' }).toArray();

    if (collections.length > 0) {
        // Count existing documents
        const count = await db.collection('comparisons').countDocuments();
        console.log(`📊 Found ${count} existing comparison(s) with old schema.`);

        // Drop the entire collection (cleanest way to reset schema + indexes)
        await db.collection('comparisons').drop();
        console.log('🗑️  Dropped "comparisons" collection (old schema).');
    } else {
        console.log('ℹ️  No "comparisons" collection found. Nothing to drop.');
    }

    // 2. Recreate collection with new index
    const newCollection = db.collection('comparisons');
    await newCollection.createIndex(
        { rater_id: 1, user1_id: 1, user2_id: 1 },
        { unique: true }
    );
    console.log('✅ Recreated "comparisons" collection with unique index on [rater_id, user1_id, user2_id].');

    console.log('\n🎉 Migration complete! The app now uses the new ratings schema.');
    await mongoose.disconnect();
    process.exit(0);
}

migrate().catch(err => {
    console.error('❌ Migration failed:', err);
    process.exit(1);
});
