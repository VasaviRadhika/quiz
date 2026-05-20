const express = require('express');
const Score = require('../models/Score');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user analytics
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const scores = await Score.find({ user: req.user._id })
      .populate('quiz', 'category');

    // Overall statistics
    const totalQuizzes = scores.length;
    const totalQuestions = scores.reduce((sum, s) => sum + s.totalQuestions, 0);
    const totalCorrect = scores.reduce((sum, s) => sum + s.correctAnswers, 0);
    const overallAccuracy = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0;
    const totalPoints = scores.reduce((sum, s) => sum + s.pointsEarned, 0);
    const averageTime = scores.length > 0
      ? scores.reduce((sum, s) => sum + s.timeTaken, 0) / scores.length
      : 0;

    // Performance by category
    const categoryStats = {};
    scores.forEach(score => {
      const category = score.quiz?.category || 'Unknown';
      if (!categoryStats[category]) {
        categoryStats[category] = {
          totalQuizzes: 0,
          totalQuestions: 0,
          correctAnswers: 0,
          totalPoints: 0,
          averageScore: 0
        };
      }
      categoryStats[category].totalQuizzes++;
      categoryStats[category].totalQuestions += score.totalQuestions;
      categoryStats[category].correctAnswers += score.correctAnswers;
      categoryStats[category].totalPoints += score.pointsEarned;
    });

    Object.keys(categoryStats).forEach(category => {
      const stats = categoryStats[category];
      stats.averageScore = stats.totalQuestions > 0
        ? (stats.correctAnswers / stats.totalQuestions) * 100
        : 0;
    });

    // Performance by difficulty
    const difficultyStats = {
      easy: { total: 0, correct: 0, points: 0 },
      medium: { total: 0, correct: 0, points: 0 },
      hard: { total: 0, correct: 0, points: 0 }
    };

    scores.forEach(score => {
      if (difficultyStats[score.difficulty]) {
        difficultyStats[score.difficulty].total += score.totalQuestions;
        difficultyStats[score.difficulty].correct += score.correctAnswers;
        difficultyStats[score.difficulty].points += score.pointsEarned;
      }
    });

    // Performance trends (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentScores = scores.filter(s => s.createdAt >= thirtyDaysAgo);
    const dailyPerformance = {};
    
    recentScores.forEach(score => {
      const date = score.createdAt.toISOString().split('T')[0];
      if (!dailyPerformance[date]) {
        dailyPerformance[date] = { quizzes: 0, accuracy: 0, points: 0 };
      }
      dailyPerformance[date].quizzes++;
      dailyPerformance[date].accuracy += score.percentage;
      dailyPerformance[date].points += score.pointsEarned;
    });

    Object.keys(dailyPerformance).forEach(date => {
      const perf = dailyPerformance[date];
      perf.accuracy = perf.accuracy / perf.quizzes;
    });

    // Topic mastery
    const masteryData = Object.fromEntries(user.mastery);
    Object.keys(masteryData).forEach(topic => {
      const m = masteryData[topic];
      m.accuracy = m.totalAttempts > 0 ? (m.correctAnswers / m.totalAttempts) * 100 : 0;
    });

    res.json({
      overall: {
        totalQuizzes,
        totalQuestions,
        totalCorrect,
        overallAccuracy: Math.round(overallAccuracy * 100) / 100,
        totalPoints,
        averageTime: Math.round(averageTime),
        level: user.level,
        points: user.points,
        streak: user.streak,
        badges: user.badges
      },
      byCategory: categoryStats,
      byDifficulty: difficultyStats,
      dailyPerformance: Object.entries(dailyPerformance)
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      mastery: masteryData
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get leaderboard
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const users = await User.find()
      .select('username points level badges streak')
      .sort({ points: -1 })
      .limit(limit);

    res.json(users.map((u, index) => ({
      rank: index + 1,
      username: u.username,
      points: u.points,
      level: u.level,
      badges: u.badges,
      streak: u.streak.current
    })));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

