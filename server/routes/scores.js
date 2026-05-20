const express = require('express');
const Score = require('../models/Score');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user's scores
router.get('/me', auth, async (req, res) => {
  try {
    const scores = await Score.find({ user: req.user._id })
      .populate('quiz', 'title category')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(scores);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get score by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const score = await Score.findById(req.params.id)
      .populate('quiz')
      .populate('user', 'username');

    if (!score) {
      return res.status(404).json({ message: 'Score not found' });
    }

    // Only allow user to see their own score
    if (score.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(score);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get recent scores
router.get('/recent/:limit', auth, async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;
    const scores = await Score.find({ user: req.user._id })
      .populate('quiz', 'title category')
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json(scores);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get best scores
router.get('/best/:limit', auth, async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;
    const scores = await Score.find({ user: req.user._id })
      .populate('quiz', 'title category')
      .sort({ percentage: -1, createdAt: -1 })
      .limit(limit);

    res.json(scores);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

