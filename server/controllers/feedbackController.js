import Feedback, { FEEDBACK_TOPICS } from '../models/Feedback.js';
import User from '../models/User.js';

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

// @route POST /api/feedback   (any logged-in user)
export const submitFeedback = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const me = userId ? await User.findById(userId).select('fullName email role') : null;
    const isAdmin = me?.role === 'admin';

    let topic = FEEDBACK_TOPICS.includes(req.body?.topic) ? req.body.topic : 'General Feedback';
    // Bug reports are for the nearbyme team only - a normal user can not file one
    if (topic === 'Bug Report' && !isAdmin) topic = 'Other';

    const subject = clean(req.body?.subject, 150);
    const message = clean(req.body?.message, 4000);
    if (!subject || !message) return res.status(400).json({ success: false, message: 'Subject and message are required.' });
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating) || 5));

    await Feedback.create({
      user: me?._id || null, userName: me?.fullName || '', userEmail: me?.email || '', userRole: me?.role || 'user',
      topic, subject, message, rating
    });
    return res.status(201).json({ success: true, message: 'Thank you! Your feedback was sent to the nearbyme.lk team.' });
  } catch (error) {
    console.error('Feedback error:', error.message);
    return res.status(500).json({ success: false, message: 'Could not send your feedback. Please try again.' });
  }
};

// @route GET /api/admin/feedback?topic=&status=   (admin only)
export const listFeedback = async (req, res) => {
  try {
    const { topic, status } = req.query;
    const query = {};
    if (topic && topic !== 'all' && FEEDBACK_TOPICS.includes(topic)) query.topic = topic;
    if (status && ['new', 'resolved'].includes(status)) query.status = status;
    const data = await Feedback.find(query).sort({ createdAt: -1 }).limit(500).lean();
    const all = await Feedback.aggregate([{ $group: { _id: '$topic', count: { $sum: 1 } } }]);
    const counts = Object.fromEntries(all.map((x) => [x._id, x.count]));
    return res.status(200).json({ success: true, data, counts });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @route PUT /api/admin/feedback/:id   { status }
export const updateFeedback = async (req, res) => {
  try {
    const status = req.body?.status === 'resolved' ? 'resolved' : 'new';
    const doc = await Feedback.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!doc) return res.status(404).json({ success: false, message: 'Feedback not found.' });
    return res.status(200).json({ success: true, data: doc });
  } catch (error) {
    return res.status(400).json({ success: false, message: 'Invalid feedback id.' });
  }
};

// @route DELETE /api/admin/feedback/:id
export const deleteFeedback = async (req, res) => {
  try {
    await Feedback.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(400).json({ success: false, message: 'Invalid feedback id.' });
  }
};
