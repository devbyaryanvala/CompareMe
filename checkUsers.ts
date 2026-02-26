import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

async function check() {
    await mongoose.connect(process.env.MONGODB_URI as string);
    const count = await mongoose.connection.collection('users').countDocuments();
    const activeCount = await mongoose.connection.collection('users').countDocuments({ status: 'active', role: { $ne: 'admin' } });
    console.log(`Total users: ${count}`);
    console.log(`Active non-admin users: ${activeCount}`);
    process.exit(0);
}
check().catch(console.error);
