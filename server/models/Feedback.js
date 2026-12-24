import mongoose from 'mongoose';

export const FEEDBACK_TOPICS = ['General Feedback', 'Bug Report', 'Feature Request', 'Listing Issue', 'UI / Design', 'Other'];

// Feedback is PRIVATE: only admins can read it (never shown back to other users).
const feedbackSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  userName: { type: String, default: '' },
  userEmail: { type: String, default: '' },
  userRole: { type: String, default: 'user' },
  topic: { type: String, enum: FEEDBACK_TOPICS, default: 'General Feedback' },
  subject: { type: String, required: true, trim: true, maxlength: 150 },
  message: { type: String, required: true, trim: true, maxlength: 4000 },
  rating: { type: Number, min: 1, max: 5, default: 5 },
  status: { type: String, enum: ['new', 'resolved'], default: 'new' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Feedback', feedbackSchema);
