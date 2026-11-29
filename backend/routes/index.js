import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import { listJobs, getJob, createJob, updateJob, deleteJob } from '../controllers/jobController.js';
import { apply, mine, forJob, changeStatus } from '../controllers/applicationController.js';
import { updateProfile, listNotifications, markRead, recruiterDashboard, adminOverview, adminUsers, changeRole } from '../controllers/platformController.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = Router();
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', protect, me);
router.put('/users/profile', protect, updateProfile);

router.get('/jobs', listJobs);
router.get('/jobs/:id', getJob);
router.post('/jobs', protect, allowRoles('recruiter', 'admin'), createJob);
router.put('/jobs/:id', protect, allowRoles('recruiter', 'admin'), updateJob);
router.delete('/jobs/:id', protect, allowRoles('recruiter', 'admin'), deleteJob);

router.post('/applications/:jobId', protect, allowRoles('candidate'), apply);
router.get('/applications/mine', protect, allowRoles('candidate'), mine);
router.get('/applications/job/:jobId', protect, allowRoles('recruiter', 'admin'), forJob);
router.patch('/applications/:id/status', protect, allowRoles('recruiter', 'admin'), changeStatus);

router.get('/notifications', protect, listNotifications);
router.patch('/notifications/read', protect, markRead);
router.get('/dashboard/recruiter', protect, allowRoles('recruiter', 'admin'), recruiterDashboard);

router.get('/admin/overview', protect, allowRoles('admin'), adminOverview);
router.get('/admin/users', protect, allowRoles('admin'), adminUsers);
router.patch('/admin/users/:id/role', protect, allowRoles('admin'), changeRole);
export default router;
