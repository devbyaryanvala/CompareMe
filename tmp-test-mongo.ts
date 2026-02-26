import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const UserSchema = new mongoose.Schema({
    username: String,
    xp: { type: Number, default: 0 },
    level: { type: Number, default: 1 }
});
const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function test() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB.");

    await User.deleteMany({ username: 'test_race_condition' });

    // Create a dummy user
    const user = await User.create({ username: 'test_race_condition', email: 'test_race@example.com', xp: 5, level: 1 });
    console.log("Created user:", user._id, "XP:", user.xp, "Level:", user.level);

    // Simulate finding and updating via aggregation pipeline
    // Should add 15 XP. New XP = 20.
    // New level: floor(sqrt(20/10)) + 1 = floor(sqrt(2)) + 1 = 1 + 1 = 2
    const updatedUser = await User.findByIdAndUpdate(user._id, [
        { $set: { xp: { $add: ["$xp", 15] } } },
        { $set: { level: { $add: [{ $floor: { $sqrt: { $divide: ["$xp", 10] } } }, 1] } } }
    ], { new: true, updatePipeline: true } as any);

    console.log("Updated user via atomic aggregation:", updatedUser);

    if (updatedUser.xp === 20 && updatedUser.level === 2) {
        console.log("✅ Math and pipeline logic is correct!");
    } else {
        console.log("❌ Update logic is incorrect.");
    }

    await User.findByIdAndDelete(user._id);
    await mongoose.disconnect();
}

test().catch(console.error);
