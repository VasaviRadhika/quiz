const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user gamification data
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('points level badges streak mastery');

    // Calculate progress to next level
    const currentLevelPoints = (user.level - 1) * 1000;
    const nextLevelPoints = user.level * 1000;
    const progressToNextLevel = ((user.points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;

    // Available badges
    const availableBadges = [
      { id: 'first-quiz', name: 'First Steps', description: 'Complete your first quiz', earned: user.badges.includes('first-quiz') },
      { id: 'week-warrior', name: 'Week Warrior', description: 'Maintain a 7-day streak', earned: user.badges.includes('week-warrior') },
      { id: 'master', name: 'Master', description: 'Earn 10,000 points', earned: user.badges.includes('master') },
      { id: 'expert', name: 'Expert', description: 'Reach level 10', earned: user.badges.includes('expert') },
      { id: 'perfectionist', name: 'Perfectionist', description: 'Score 100% on a quiz', earned: user.badges.includes('perfectionist') },
      { id: 'speed-demon', name: 'Speed Demon', description: 'Complete a quiz in under 2 minutes', earned: user.badges.includes('speed-demon') }
    ];

    res.json({
      points: user.points,
      level: user.level,
      progressToNextLevel: Math.max(0, Math.min(100, progressToNextLevel)),
      badges: user.badges,
      availableBadges,
      streak: user.streak,
      mastery: Object.fromEntries(user.mastery)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

