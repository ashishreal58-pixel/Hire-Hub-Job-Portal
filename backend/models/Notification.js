import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  message: { type: String, required: true },
  readAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ user:  1, createdAt: -1 });
export default mongoose.model('Notification', schema);
