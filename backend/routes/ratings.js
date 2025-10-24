const express = require('express');
const mongoose = require('mongoose');
const Rating = require('../models/ratingModel');
const Game = require('../models/gameModel');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });

    const { gameId, rating, review } = req.body;

    // Find or create the Game document
    let game = await Game.findOne({ steamAppId: gameId });
    if (!game) {
      game = await Game.create({ steamAppId: gameId, name: 'Unknown Game' });
    }

    const ratingDoc = new Rating({
      game: game._id, 
      rating,
      review,
      user: req.session.userId,
    });

    await ratingDoc.save();
    res.status(201).json(ratingDoc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

router.get('/:gameId', async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.gameId)) {
    return res.status(400).json({ error: 'Invalid gameId' });
  }
  try {
    const ratings = await Rating.find({ game: req.params.gameId }).populate('user', 'username');
    res.json(ratings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
});

module.exports = router;
