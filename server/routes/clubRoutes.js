import express from 'express';
import Item from '../models/Item.js';
import { buildItemQuery } from '../utils/itemQuery.js';

const router = express.Router();

// GET /api/clubs  -> approved clubs with the same filters + search as every other category
router.get('/', async (req, res) => {
  try {
    const { query } = buildItemQuery({ ...req.query, category: 'club' });
    const items = await Item.find(query).sort({ searchCount: -1, createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
