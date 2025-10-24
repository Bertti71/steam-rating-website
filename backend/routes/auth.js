const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const router = express.Router();

// rekisteröinti
router.post('/register', async (req, res) => {
  const { username, steamId, password } = req.body;
  if (!steamId || !username || !password) {
    return res.status(400).json({ error: 'Username, Steam ID and password are required' });
  }
  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({ username, steamId, passwordHash });
    await user.save();
    res.status(201).json({ message: 'User registered' });
  } catch (e) {
    res.status(400).json({ error: 'Username may already be taken or invalid data' });
  }
});

// login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (!user || !user.passwordHash) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return res.status(401).json({ error: 'Unauthorized' });
  req.session.userId = user._id;
  res.json({ message: 'Logged in', userId: user._id });
});

// logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out' });
});

module.exports = router;
