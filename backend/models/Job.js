import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'], required: true },
  description: { type: String, required: true },
  requirements: { type: [String], default: [] },
  salaryRange: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
schema.index({ title: 1, location: 1, type: 1, isActive: 1 });
export default mongoose.model('Job', schema);
