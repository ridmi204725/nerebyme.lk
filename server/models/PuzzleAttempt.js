import mongoose from 'mongoose';

// One issued puzzle. The answer lives ONLY here (never sent to the browser) so a user can
// not read it from the network tab. Documents expire automatically after 2 days.
const puzzleAttemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  category: { type: String, required: true },
  type: { type: String, required: true },
  answer: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  maxAttempts: { type: Number, default: 3 },
  solved: { type: Boolean, default: false },
  rewarded: { type: Boolean, default: false },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 2 }
});

puzzleAttemptSchema.index({ user: 1, category: 1, createdAt: -1 });

export default mongoose.model('PuzzleAttempt', puzzleAttemptSchema);
