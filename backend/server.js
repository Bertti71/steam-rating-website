const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const Rating = require('./models/ratingModel');
const User = require('./models/userModel');
const Game = require('./models/gameModel');

mongoose.set('strictQuery', false);

mongoose
  .connect('mongodb://127.0.0.1:27017/steam-rating', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB error:', err.message));

const app = express();

app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true,
  })
);

app.use(bodyParser.json());

app.use(
  session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false,
  })
);

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const ratingsRoutes = require('./routes/ratings');

app.use('/auth', authRoutes);
app.use('/profile', profileRoutes);
app.use('/ratings', ratingsRoutes);

app.post('/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

app.get('/ratings/latest', async (req, res) => {
  try {
    const latestReview = await Rating.findOne()
      .sort({ createdAt: -1 })
      .populate('user', 'username')
      .populate('game', 'name');

    if (!latestReview) return res.json({ review: null });

    res.json({
      review: latestReview.review,
      rating: latestReview.rating,
      gameName: latestReview.game.name,
      username: latestReview.user.username,
    });
  } catch (err) {
    console.error('Error fetching latest review:', err);
    res.status(500).json({ error: 'Failed to fetch latest review' });
  }
});

app.get('/profile/reviews', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });

  try {
    const userReviews = await Rating.find({ user: req.session.userId })
      .populate('game', 'name')
      .select('rating review createdAt');

    res.json(
      userReviews.map((r) => ({
        gameName: r.game.name,
        rating: r.rating,
        review: r.review,
        date: r.createdAt,
      }))
    );
  } catch (err) {
    console.error('Error fetching user reviews:', err);
    res.status(500).json({ error: 'Failed to fetch user reviews' });
  }
});

app.use(express.static(path.join(__dirname, '../frontend')));

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
