import PuzzleAttempt from '../models/PuzzleAttempt.js';
import User from '../models/User.js';
import { generatePuzzle, normalizeAnswer, PUZZLE_CATEGORIES } from '../utils/puzzleGenerator.js';

const REWARD_CAP = 3;       // points a user can earn per category per day
const ISSUE_CAP = 8;        // puzzles a user can open per category per day
const MAX_ATTEMPTS = 3;     // answers allowed per puzzle
const PUZZLE_TTL_MS = 30 * 60 * 1000;

const getUserId = (req) => req.user?.id || req.user?._id;

// "Today" in Sri Lanka time (UTC+5:30)
const startOfToday = () => {
  const offset = 5.5 * 60 * 60 * 1000;
  const lk = new Date(Date.now() + offset);
  lk.setUTCHours(0, 0, 0, 0);
  return new Date(lk.getTime() - offset);
};

const usageFor = async (userId, category) => {
  const since = startOfToday();
  const [issuedToday, solvedToday] = await Promise.all([
    PuzzleAttempt.countDocuments({ user: userId, category, createdAt: { $gte: since } }),
    PuzzleAttempt.countDocuments({ user: userId, category, createdAt: { $gte: since }, rewarded: true })
  ]);
  return { issuedToday, solvedToday, rewardCap: REWARD_CAP, issueCap: ISSUE_CAP };
};

// @route GET /api/puzzles/status
export const getPuzzleStatus = async (req, res) => {
  try {
    const userId = getUserId(req);
    const user = await User.findById(userId).select('points');
    const categories = {};
    await Promise.all(PUZZLE_CATEGORIES.map(async (c) => { categories[c] = await usageFor(userId, c); }));
    return res.status(200).json({ success: true, data: { points: user?.points || 0, categories } });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/puzzles/new   { category }
export const newPuzzle = async (req, res) => {
  try {
    const userId = getUserId(req);
    const category = String(req.body?.category || '');
    if (!PUZZLE_CATEGORIES.includes(category)) {
      return res.status(400).json({ success: false, message: 'Unknown category.' });
    }

    const usage = await usageFor(userId, category);
    if (usage.solvedToday >= REWARD_CAP) {
      return res.status(429).json({ success: false, code: 'REWARD_CAP', message: 'You already earned the maximum points here today. Come back tomorrow!', usage });
    }
    if (usage.issuedToday >= ISSUE_CAP) {
      return res.status(429).json({ success: false, code: 'ISSUE_CAP', message: 'Too many puzzles opened today. Try again tomorrow!', usage });
    }

    const puzzle = generatePuzzle(category);
    const doc = await PuzzleAttempt.create({
      user: userId,
      category,
      type: puzzle.type,
      answer: puzzle.answer,
      maxAttempts: MAX_ATTEMPTS,
      expiresAt: new Date(Date.now() + PUZZLE_TTL_MS)
    });

    return res.status(201).json({
      success: true,
      data: {
        id: doc._id,
        category,
        type: puzzle.type,
        payload: puzzle.payload,
        attemptsLeft: MAX_ATTEMPTS,
        usage: { ...usage, issuedToday: usage.issuedToday + 1 }
      }
    });
  } catch (error) {
    console.error('New puzzle error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @route POST /api/puzzles/answer   { id, answer }
export const submitAnswer = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { id } = req.body || {};
    const raw = req.body?.answer;
    if (!id || raw === undefined || raw === null || String(raw).length > 200) {
      return res.status(400).json({ success: false, message: 'Puzzle id and answer are required.' });
    }

    // reserve an attempt atomically (prevents parallel guessing / double rewards)
    const doc = await PuzzleAttempt.findOneAndUpdate(
      {
        _id: id, user: userId, solved: false, expiresAt: { $gt: new Date() },
        $expr: { $lt: ['$attempts', '$maxAttempts'] }
      },
      { $inc: { attempts: 1 } },
      { new: true }
    ).catch(() => null);

    if (!doc) {
      return res.status(410).json({ success: false, code: 'CLOSED', message: 'This puzzle is finished or expired. Start a new one.' });
    }

    const given = normalizeAnswer(doc.type, raw);
    const correct = given !== '' && given === doc.answer;

    if (!correct) {
      const attemptsLeft = Math.max(0, doc.maxAttempts - doc.attempts);
      return res.status(200).json({ success: true, correct: false, attemptsLeft, finished: attemptsLeft === 0 });
    }

    const claimed = await PuzzleAttempt.updateOne({ _id: doc._id, rewarded: false }, { $set: { solved: true, rewarded: true } });
    let user = null;
    if (claimed.modifiedCount === 1) {
      const usage = await usageFor(userId, doc.category);
      // the daily cap is re-checked here so parallel puzzles can not bypass it
      if (usage.solvedToday <= REWARD_CAP) {
        user = await User.findByIdAndUpdate(userId, { $inc: { points: 1 } }, { new: true }).select('points');
      }
    }
    const usage = await usageFor(userId, doc.category);
    return res.status(200).json({
      success: true,
      correct: true,
      pointsAwarded: user ? 1 : 0,
      points: user ? user.points : undefined,
      usage
    });
  } catch (error) {
    console.error('Submit puzzle error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
