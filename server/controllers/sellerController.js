import Item from '../models/Item.js';
import User from '../models/User.js';
import {
  isValidHotelCategory,
  normalizeLegacyHotelCategory
} from '../constants/hotelCategories.js';
<<<<<<< HEAD
import { sanitizeItemPayload } from '../utils/itemPayload.js';

const getUserId = (req) => req.user?.id || req.user?._id;

// @desc    Get items created by logged-in seller / user
// @route   GET /api/seller/items
export const getSellerItems = async (req, res) => {
  try {
    const items = await Item.find({ createdBy: getUserId(req) }).sort({ createdAt: -1 });
=======
// @desc    Get items created by logged-in seller
// @route   GET /api/seller/items
export const getSellerItems = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const items = await Item.find({ createdBy: userId }).sort({ createdAt: -1 });
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    return res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

<<<<<<< HEAD
// @desc    Points summary. "Points" are the stored balance, the breakdown is calculated
//          separately from the items the user really added (1 item = 1 point).
// @route   GET /api/seller/points
export const getMyPoints = async (req, res) => {
  try {
    const userId = getUserId(req);
    const [user, items] = await Promise.all([
      User.findById(userId).select('points fullName'),
      Item.find({ createdBy: userId }).select('category status isApproved createdAt name')
    ]);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const byCategory = {};
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    items.forEach((it) => {
      byCategory[it.category] = (byCategory[it.category] || 0) + 1;
      if (it.isApproved) approved += 1;
      else if (it.status === 'rejected') rejected += 1;
      else pending += 1;
    });

    const itemsAdded = items.length;
    return res.status(200).json({
      success: true,
      data: {
        points: user.points || 0,
        itemsAdded,
        earnedFromItems: approved,     // 1 point per APPROVED item
        approved,
        pending,
        rejected,
        byCategory,
        recent: items
          .slice()
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5)
          .map((i) => ({ _id: i._id, name: i.name, category: i.category, createdAt: i.createdAt }))
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new item by a logged-in user / seller
// @route   POST /api/seller/items
export const createSellerItem = async (req, res) => {
  try {
    const userId = getUserId(req);
    const payload = sanitizeItemPayload(req.body);

    if (!payload.name || !payload.location || !payload.district || !payload.category || !payload.contact) {
      return res.status(400).json({ success: false, message: 'Please provide name, location, district, category and contact.' });
=======
// @desc    Create new item by seller
// @route   POST /api/seller/items
export const createSellerItem = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const payload = { ...req.body };

    if (!payload.name || !payload.location || !payload.district || !payload.category || !payload.contact) {
      return res.status(400).json({ success: false, message: "Please provide name, location, district, category and contact." });
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    }

    if (payload.category === 'hotels') {
      const legacy = normalizeLegacyHotelCategory(payload.subCategory);
      payload.hotelType = payload.hotelType || legacy.hotelType;
      payload.hotelTier = payload.hotelTier || legacy.hotelTier;

      if (!isValidHotelCategory(payload.hotelType, payload.hotelTier, payload.subCategory)) {
        return res.status(400).json({ success: false, message: 'Please select a valid hotel type, tier and category.' });
      }
    }

<<<<<<< HEAD
=======
    // Never trust a client-supplied approval flag.
    delete payload.isApproved;
    delete payload.status;
    delete payload.createdBy;
    delete payload._id;
    delete payload.createdAt;
    delete payload.updatedAt;

>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    const newItem = await Item.create({
      ...payload,
      name: payload.name.trim(),
      title: payload.title || payload.name.trim(),
      contact: String(payload.contact).trim(),
      isApproved: false,
      status: 'pending',
<<<<<<< HEAD
      pointsAwarded: false, // the point is given later, when the admin approves the place
      createdBy: userId
    });

    const currentUser = await User.findById(userId).select('points');

    return res.status(201).json({
      success: true,
      message: 'Submitted successfully. Your listing is waiting for Admin approval. You will get +1 point once it is approved.',
      points: currentUser ? currentUser.points : 0,
=======
      createdBy: userId
    });

    const updatedUser = await User.findByIdAndUpdate(userId, { $inc: { points: 1 } }, { new: true });

    return res.status(201).json({
      success: true,
      message: "Submitted successfully. Your listing is waiting for Admin approval.",
      points: updatedUser ? updatedUser.points : 0,
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
      data: newItem
    });
  } catch (error) {
    console.error('Seller create item error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

<<<<<<< HEAD
// @desc    Update item that belongs to the logged-in user
// @route   PUT /api/seller/items/:id
export const updateSellerItem = async (req, res) => {
  try {
    const userId = getUserId(req);
=======
// @desc    Update seller item
// @route   PUT /api/seller/items/:id
export const updateSellerItem = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    const { id } = req.params;

    const item = await Item.findOne({ _id: id, createdBy: userId });
    if (!item) {
<<<<<<< HEAD
      return res.status(404).json({ success: false, message: 'Item not found or unauthorized' });
    }

    const updateData = sanitizeItemPayload(req.body);
    delete updateData.category; // category can not be moved by the owner

    if (item.category === 'hotels') {
      const legacy = normalizeLegacyHotelCategory(updateData.subCategory ?? item.subCategory);
      updateData.hotelType = updateData.hotelType || item.hotelType || legacy.hotelType;
      updateData.hotelTier = updateData.hotelTier || item.hotelTier || legacy.hotelTier;
      if (!isValidHotelCategory(updateData.hotelType, updateData.hotelTier, updateData.subCategory ?? item.subCategory)) {
=======
      return res.status(404).json({ success: false, message: "Item not found or unauthorized" });
    }

    let updateData = { ...req.body };

    if (item.category === 'hotels') {
      const legacy = normalizeLegacyHotelCategory(updateData.subCategory);
      updateData.hotelType = updateData.hotelType || legacy.hotelType;
      updateData.hotelTier = updateData.hotelTier || legacy.hotelTier;
      if (!isValidHotelCategory(updateData.hotelType, updateData.hotelTier, updateData.subCategory)) {
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
        return res.status(400).json({ success: false, message: 'Please select a valid hotel type, tier and category.' });
      }
    }

<<<<<<< HEAD
    // Any owner edit goes back to the admin for review.
=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
    updateData.isApproved = false;
    updateData.status = 'pending';

    const updatedItem = await Item.findByIdAndUpdate(id, { $set: updateData }, { new: true });
<<<<<<< HEAD
    return res.status(200).json({ success: true, message: 'Listing updated and submitted for admin review.', data: updatedItem });
=======
    return res.status(200).json({ success: true, message: "Listing updated and submitted for admin review.", data: updatedItem });
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
