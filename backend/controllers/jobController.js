import Job from '../models/Job.js';
export async function listJobs(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 10));
  const filter = { isActive: true };
  for (const key of ['title', 'location']) {
    if (req.query[key]) filter[key] = { $regex: String(req.query[key]).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  }
  if (req.query.type) filter.type = req.query.type;
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('createdBy', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter)
  ]);
  res.json({ jobs, total, page, pages: Math.ceil(total / limit) });
}
export async function getJob(req, res) {
  const job = await Job.findById(req.params.id).populate('createdBy', 'name');
  if (!job || (!job.isActive && req.user?.role !== 'admin')) return res.status(404).json({ message: 'Job not found' });
  res.json({ job });
}
export async function createJob(req, res) {
  const { title, company, location, type, description, requirements, salaryRange } = req.body;
  if (!title || !company || !location || !type || !description) return res.status(400).json({ message: 'Complete all required fields' });
  const job = await Job.create({ title, company, location, type, description, requirements: requirements || [], salaryRange, createdBy: req.user._id });
  res.status(201).json({ job });
}
export async function updateJob(req, res) {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && String(job.createdBy) !== String(req.user._id)) return res.status(403).json({ message: 'Not your job' });
  for (const key of ['title', 'company', 'location', 'type', 'description', 'requirements', 'salaryRange', 'isActive']) {
    if (req.body[key] !== undefined) job[key] = req.body[key];
  }
  await job.save();
  res.json({ job });
}
export async function deleteJob(req, res) {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && String(job.createdBy) !== String(req.user._id)) return res.status(403).json({ message: 'Not your job' });
  job.isActive = false;
  await job.save();
  res.json({ message: 'Job closed' });
}
