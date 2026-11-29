import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import { safeUser } from '../utils/token.js';

export async function updateProfile(req, res) {
  const profile = req.user.profile;
  for (const key of ['phone', 'location', 'resumeUrl', 'resumeText', 'bio']) if (req.body[key] !== undefined) profile[key] = String(req.body[key]);
  if (req.body.skills !== undefined) profile.skills = Array.isArray(req.body.skills) ? req.body.skills : String(req.body.skills).split(',').map(x => x.trim()).filter(Boolean);
  if (req.body.name !== undefined) req.user.name = String(req.body.name).trim();
  await req.user.save();
  res.json({ user: safeUser(req.user) });
}
export async function listNotifications(req, res) {
  res.json({ notifications: await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50) });
}
export async function markRead(req, res) {
  await Notification.updateMany({ user: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  res.json({ message: 'Notifications marked as read' });
}
export async function recruiterDashboard(req, res) {
  const jobs = await Job.find(req.user.role === 'admin' ? {} : { createdBy: req.user._id }).sort({ createdAt: -1 });
  const ids = jobs.map(job => job._id);
  const [statuses, totals] = await Promise.all([
    Application.aggregate([{ $match: { job: { $in: ids } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.aggregate([{ $match: { job: { $in: ids } } }, { $group: { _id: '$job', count: { $sum: 1 } } }])
  ]);
  const statusCounts = { applied: 0, shortlisted: 0, rejected: 0, hired: 0 };
  statuses.forEach(item => { statusCounts[item._id] = item.count; });
  res.json({
    totalJobs: jobs.length, totalApplications: Object.values(statusCounts).reduce((a, b) => a + b, 0),
    statusCounts, jobStats: jobs.map(job => ({ job, applications: totals.find(x => String(x._id) === String(job._id))?.count || 0 }))
  });
}
export async function adminOverview(req, res) {
  const [users, candidates, recruiters, jobs, applications] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'candidate' }), User.countDocuments({ role: 'recruiter' }),
    Job.countDocuments(), Application.countDocuments()
  ]);
  res.json({ users, candidates, recruiters, jobs, applications });
}
export async function adminUsers(req, res) { res.json({ users: (await User.find().sort({ createdAt: -1 }).limit(200)).map(safeUser) }); }
export async function changeRole(req, res) {
  const { role } = req.body;
  if (!['candidate', 'recruiter', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
  if (String(req.params.id) === String(req.user._id) && role !== 'admin') return res.status(400).json({ message: 'Cannot remove your own admin role' });
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user: safeUser(user) });
}
