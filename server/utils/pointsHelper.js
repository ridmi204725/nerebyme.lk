import Item from '../models/Item.js';
import User from '../models/User.js';

// A user earns +1 point for a place ONLY after the admin approves it.
// The `pointsAwarded` flag is flipped atomically, so a place can never pay twice
// (e.g. approve -> pending -> approve again, or a double click on "Approve").
export const awardApprovalPoint = async (itemId) => {
  const item = await Item.findOneAndUpdate(
    { _id: itemId, isApproved: true, pointsAwarded: { $ne: true }, createdBy: { $ne: null } },
    { $set: { pointsAwarded: true } },
    { new: true }
  );
  if (!item) return null;

  const owner = await User.findById(item.createdBy).select('role');
  if (!owner || owner.role === 'admin') return null; // admins do not collect points

  return User.findByIdAndUpdate(item.createdBy, { $inc: { points: 1 } }, { new: true }).select('points');
};
