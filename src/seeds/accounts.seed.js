import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../modules/user/user.model.js';

const PASSWORD = 'KrishiHaat@123';
const authUrl = new URL(process.env.AUTH_JWKS_URL).origin;

const accounts = [
  { name: 'KrishiHaat Admin', email: 'admin@krishihaat.demo', role: 'admin', phone: '01700000001', district: 'Dhaka' },
  { name: 'Rahim Uddin', email: 'barind@krishihaat.demo', role: 'operator', farmName: 'Barind Mango Growers', phone: '01700000002', district: 'Rajshahi' },
  { name: 'Karim Hossain', email: 'sundarban@krishihaat.demo', role: 'operator', farmName: 'Sundarban Harvest Collective', phone: '01700000003', district: 'Khulna' },
  { name: 'Nusrat Jahan', email: 'buyer1@krishihaat.demo', role: 'user', phone: '01700000004', district: 'Dhaka' },
  { name: 'Tanvir Ahmed', email: 'buyer2@krishihaat.demo', role: 'user', phone: '01700000005', district: 'Chattogram' },
];

await connectDB();

for (const a of accounts) {
  if (!(await User.exists({ email: a.email }))) {
    const res = await fetch(`${authUrl}/api/auth/sign-up/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: authUrl },
      body: JSON.stringify({ ...a, password: PASSWORD, farmName: a.farmName || '' }),
    });
    if (!res.ok) {
      console.log(`Failed: ${a.email}`, await res.text());
      continue;
    }
  }
  // sign-up e admin hole 'user' hoye jay, tai role ar verification ekhane set
  await User.updateOne(
    { email: a.email },
    { $set: { role: a.role, isVerified: a.role !== 'user', farmName: a.farmName || '' } }
  );
  console.log(`Ready: ${a.email}`);
}

await mongoose.disconnect();