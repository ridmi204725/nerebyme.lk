import express from 'express';
import { verifyToken } from '../middleware/authMiddleware.js';
import { getPuzzleStatus, newPuzzle, submitAnswer } from '../controllers/puzzleController.js';

const router = express.Router();

router.get('/status', verifyToken, getPuzzleStatus);
router.post('/new', verifyToken, newPuzzle);
router.post('/answer', verifyToken, submitAnswer);

export default router;
