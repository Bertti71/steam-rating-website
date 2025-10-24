const express = require('express');
const User = require('../models/userModel');
const Rating = require('../models/ratingModel');
const router = express.Router();

router.get('/', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const user = await User.findById(req.session.userId, { passwordHash: 0 });
    const ratings = await Rating.find({ user: user._id });
    res.json({ user, ratings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

module.exports = router;
