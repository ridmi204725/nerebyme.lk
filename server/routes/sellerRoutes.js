import express from 'express';
const router = express.Router();
<<<<<<< HEAD
import { getSellerItems, createSellerItem, updateSellerItem, getMyPoints } from '../controllers/sellerController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

router.get('/items', verifyToken, getSellerItems);
router.get('/points', verifyToken, getMyPoints);
=======
import { getSellerItems, createSellerItem, updateSellerItem } from '../controllers/sellerController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

router.get('/items', verifyToken, getSellerItems);
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
router.post('/items', verifyToken, createSellerItem);
router.put('/items/:id', verifyToken, updateSellerItem);

export default router;
