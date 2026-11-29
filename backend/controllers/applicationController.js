import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Notification from '../models/Notification.js';

export async function apply(req, res) {
  const job = await Job.findOne({ _id: req.params.jobId, isActive: true });
  if (!job) return res.status(404).json({ message: 'Active job not found' });
  try {
    const application = await Application.create({
      job: job._id, candidate: req.user._id, coverLetter: req.body.coverLetter || '',
      statusHistory: [{ status: 'applied', changedBy: req.user._id }]
    });
    res.status(201).json({ application });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'You have already applied to this job' });
    throw err;
  }
}
export async function mine(req, res) {
  const applications = await Application.find({ candidate: req.user._id }).populate('job').sort({ createdAt: -1 });
  res.json({ applications }); 
}
export async function forJob(req, res) {
  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && String(job.createdBy) !== String(req.user._id)) return res.status(403).json({ message: 'Not your job' });
  const applications = await Application.find({ job: job._id }).populate('candidate', 'name email profile').sort({ createdAt: -1 });
  res.json({ applications });
}
export async function changeStatus(req, res) {
  const { status } = req.body;
  if (!['shortlisted', 'rejected', 'hired'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const application = await Application.findById(req.params.id).populate('job');
  if (!application) return res.status(404).json({ message: 'Application not found' });
  if (req.user.role !== 'admin' && String(application.job.createdBy) !== String(req.user._id)) return res.status(403).json({ message: 'Not authorized' });
  application.status = status;
  application.statusHistory.push({ status, changedBy: req.user._id });
  await application.save();
  const notification = await Notification.create({
    user: application.candidate,
    application: application._id,
    job: application.job._id,
    message: `Your application for ${application.job.title} is now ${status}.`
  });

  req.app.get('io')
    .to(`user:${application.candidate}`)
    .emit('notification:new', notification);

  res.json({ application, notification });
}
