import express from 'express';
import db from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const resources = db.data.resources.filter((item) => item.is_active === 1);
    res.json({ resources });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load resources' });
  }
});

export default router;
