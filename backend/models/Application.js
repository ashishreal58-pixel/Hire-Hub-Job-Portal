import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverLetter: { type: String, default: '' },
  status: { type: String, enum: ['applied', 'shortlisted', 'rejected', 'hired'], default: 'applied' },
  statusHistory: [{
    status: { type: String, enum: ['applied', 'shortlisted', 'rejected', 'hired'] },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }]
}, { timestamps: true });
schema.index({ job: 1, candidate: 1 }, { unique: true });
schema.index({ candidate: 1, createdAt: -1 });
export default mongoose.model('Application', schema);
