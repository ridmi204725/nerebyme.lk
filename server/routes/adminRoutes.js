import express from 'express';
const router = express.Router();

import {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
    bulkApproveItems,
    bulkDeleteItems,
    getUsers,
    updateUser,
    getPendingSellers,
    approveSeller,
    addReview,
    addPackageImage,
    updatePackageImage,
    deletePackageImage,
    getAllReviews,
    updateReview,
    deleteReview
} from '../controllers/adminController.js';

import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';
<<<<<<< HEAD
import { listFeedback, updateFeedback, deleteFeedback } from '../controllers/feedbackController.js';
=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108

router.post('/items', verifyToken, createItem);
router.get('/items', verifyToken, verifyAdmin, getItems);

// ස්ථාවර (static) රවුට්ස් සහ bulk රවුට්ස්, dynamic ID (:id) රවුට් එකට ඉහළින් තැබීම වැදගත් වේ
router.put('/items/bulk-approve', verifyToken, verifyAdmin, bulkApproveItems);
router.post('/items/bulk-delete', verifyToken, verifyAdmin, bulkDeleteItems);

// ── තනි අයිතමයක් ලබාගැනීමේ Route එක ──
// (මෙයට Token අවශ්‍ය නම් verifyToken එකතු කරන්න, නැතහොත් පොදුවේ හැමෝටම පෙනෙන්නට තබන්න)
router.get('/items/:id', getItemById);

router.put('/items/:id', verifyToken, verifyAdmin, updateItem);
router.delete('/items/:id', verifyToken, verifyAdmin, deleteItem);

// User & Points Management
router.get('/users', verifyToken, verifyAdmin, getUsers);
router.get('/pending-sellers', verifyToken, verifyAdmin, getPendingSellers);
router.put('/approve-seller/:id', verifyToken, verifyAdmin, approveSeller);
router.put('/users/:id', verifyToken, verifyAdmin, updateUser);
router.post('/items/:id/reviews', verifyToken, addReview);
router.get('/reviews', verifyToken, verifyAdmin, getAllReviews);
router.put('/items/:id/reviews/:reviewId', verifyToken, verifyAdmin, updateReview);
router.delete('/items/:id/reviews/:reviewId', verifyToken, verifyAdmin, deleteReview);

// Admin-only package/menu/promotional image CRUD
router.post('/items/:id/packages', verifyToken, verifyAdmin, addPackageImage);
router.put('/items/:id/packages/:packageId', verifyToken, verifyAdmin, updatePackageImage);
router.delete('/items/:id/packages/:packageId', verifyToken, verifyAdmin, deletePackageImage);


<<<<<<< HEAD
// Feedback & bug reports: admin only
router.get('/feedback', verifyToken, verifyAdmin, listFeedback);
router.put('/feedback/:id', verifyToken, verifyAdmin, updateFeedback);
router.delete('/feedback/:id', verifyToken, verifyAdmin, deleteFeedback);

=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
export default router;