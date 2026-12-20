import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../modules/user/user.model.js';

const email = process.argv[2];
if (!email) {
  console.log('Usage: npm run verify-operator -- operator@email.com');
  process.exit(1);
}

await connectDB();
const result = await User.updateOne({ email, role: 'operator' }, { $set: { isVerified: true } });
console.log(result.matchedCount ? 'Operator verified' : 'Operator not found');
await mongoose.disconnect();