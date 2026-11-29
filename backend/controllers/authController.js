import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { signToken, safeUser } from '../utils/token.js';

export async function register(req, res) {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (String(password).length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  if (role && !['candidate', 'recruiter'].includes(role)) return res.status(400).json({ message: 'Invalid registration role' });
  const normalizedEmail = String(email).toLowerCase().trim();
  if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: 'Email already registered' });
  const user = await User.create({ name, email: normalizedEmail, password: await bcrypt.hash(password, 12), role: role || 'candidate' });
  res.status(201).json({ token: signToken(user), user: safeUser(user) });
}
export async function login(req, res) {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: signToken(user), user: safeUser(user) });
}
export async function me(req, res) { res.json({ user: safeUser(req.user) }); }
