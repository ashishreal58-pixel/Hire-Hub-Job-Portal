import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD');
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const admin = await User.findOneAndUpdate(
    { email }, { $set: { name: ADMIN_NAME, role: 'admin', password } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log(Admin account ready: ${admin.email});
} finally {
  await mongoose.disconnect();
}
