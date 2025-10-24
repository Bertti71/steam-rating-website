const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  steamAppId: { type: String, required: true, unique: true },
  name: { type: String, required: true }
});

const Game = mongoose.model('Game', gameSchema);

module.exports = Game;
