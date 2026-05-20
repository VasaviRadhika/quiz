const express = require('express');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { calculateDifficulty } = require('../utils/adaptiveLearning');

const router = express.Router();

// Get all quizzes
router.get('/', async (req, res) => {
  try {
    const quizzes = await Quiz.find().select('-questions.correctAnswer');
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get quiz by ID (without correct answers)
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Remove correct answers from response
    const quizData = quiz.toObject();
    quizData.questions = quizData.questions.map(q => {
      const { correctAnswer, ...rest } = q;
      return rest;
    });

    res.json(quizData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get adaptive quiz (personalized based on user performance)
router.get('/adaptive/:category', auth, async (req, res) => {
  try {
    const { category } = req.params;
    const user = await User.findById(req.user._id);

    // Get all quizzes in category
    const quizzes = await Quiz.find({ category });
    
    if (quizzes.length === 0) {
      return res.status(404).json({ message: 'No quizzes found in this category' });
    }

    // Select random quiz
    const randomQuiz = quizzes[Math.floor(Math.random() * quizzes.length)];

    // Filter questions based on user mastery
    const adaptiveQuestions = randomQuiz.questions.map(question => {
      const recommendedDifficulty = calculateDifficulty(user.mastery, question.topic);
      
      return {
        ...question.toObject(),
        recommendedDifficulty,
        currentDifficulty: question.difficulty
      };
    }).filter(q => {
      // Include questions at or below recommended difficulty
      const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
      return difficultyOrder[q.currentDifficulty] <= difficultyOrder[q.recommendedDifficulty] + 1;
    });

    // If no questions match, return all questions
    const finalQuestions = adaptiveQuestions.length > 0 
      ? adaptiveQuestions.slice(0, 10) // Limit to 10 questions
      : randomQuiz.questions.slice(0, 10);

    const quizData = {
      _id: randomQuiz._id,
      title: randomQuiz.title,
      description: randomQuiz.description,
      category: randomQuiz.category,
      timeLimit: randomQuiz.timeLimit,
      questions: finalQuestions.map(q => {
        const { correctAnswer, ...rest } = q;
        // Ensure _id is included
        return {
          _id: q._id,
          ...rest
        };
      })
    };

    res.json(quizData);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create quiz (admin only - for seeding)
router.post('/', auth, async (req, res) => {
  try {
    const quiz = new Quiz(req.body);
    await quiz.save();
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Submit adaptive quiz answers
router.post('/adaptive/submit', auth, async (req, res) => {
  try {
    const { quizId, answers, timeTaken, questions } = req.body;
    
    if (!quizId || !questions) {
      return res.status(400).json({ message: 'Quiz ID and questions are required' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    let correctCount = 0;
    const detailedAnswers = [];

    answers.forEach((answer, index) => {
      const questionId = questions[index]?._id;
      const question = quiz.questions.find(q => q._id.toString() === questionId);
      const isCorrect = question && question.correctAnswer === answer.selectedAnswer;
      if (isCorrect) correctCount++;

      detailedAnswers.push({
        questionId: question?._id,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        timeSpent: answer.timeSpent || 0
      });
    });

    const percentage = (correctCount / answers.length) * 100;
    const averageDifficulty = detailedAnswers.reduce((sum, answer, index) => {
      const question = quiz.questions.find(q => q._id.toString() === detailedAnswers[index].questionId?.toString());
      if (!question) return sum;
      const diff = { easy: 1, medium: 2, hard: 3 }[question.difficulty] || 1;
      return sum + diff;
    }, 0) / detailedAnswers.length;

    const difficulty = averageDifficulty >= 2.5 ? 'hard' : averageDifficulty >= 1.5 ? 'medium' : 'easy';

    const Score = require('../models/Score');
    const { calculatePoints } = require('../utils/adaptiveLearning');
    
    let totalPoints = 0;
    detailedAnswers.forEach((answer) => {
      const question = quiz.questions.find(q => q._id.toString() === answer.questionId?.toString());
      if (question && answer.isCorrect) {
        const points = calculatePoints(
          question.difficulty,
          true,
          answer.timeSpent,
          question.timeLimit || 60
        );
        totalPoints += points;
      }
    });

    const score = new Score({
      user: req.user._id,
      quiz: quiz._id,
      score: correctCount,
      totalQuestions: answers.length,
      correctAnswers: correctCount,
      percentage,
      timeTaken,
      answers: detailedAnswers,
      difficulty,
      pointsEarned: totalPoints
    });

    await score.save();
    await updateUserProgress(req.user._id, detailedAnswers, quiz, totalPoints);

    res.json({
      score: {
        correctAnswers: correctCount,
        totalQuestions: answers.length,
        percentage: Math.round(percentage),
        pointsEarned: totalPoints,
        timeTaken
      },
      answers: detailedAnswers.map(a => ({
        questionId: a.questionId,
        isCorrect: a.isCorrect
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Submit quiz answers
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const { answers, timeTaken } = req.body;
    let correctCount = 0;
    const detailedAnswers = [];

    answers.forEach((answer, index) => {
      const question = quiz.questions[index];
      const isCorrect = question && question.correctAnswer === answer.selectedAnswer;
      if (isCorrect) correctCount++;

      detailedAnswers.push({
        questionId: question?._id,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        timeSpent: answer.timeSpent || 0
      });
    });

    const percentage = (correctCount / quiz.questions.length) * 100;
    const averageDifficulty = quiz.questions.reduce((sum, q) => {
      const diff = { easy: 1, medium: 2, hard: 3 }[q.difficulty] || 1;
      return sum + diff;
    }, 0) / quiz.questions.length;

    const difficulty = averageDifficulty >= 2.5 ? 'hard' : averageDifficulty >= 1.5 ? 'medium' : 'easy';

    // Calculate points
    const Score = require('../models/Score');
    const { calculatePoints } = require('../utils/adaptiveLearning');
    
    let totalPoints = 0;
    detailedAnswers.forEach((answer, index) => {
      const question = quiz.questions[index];
      if (answer.isCorrect) {
        const points = calculatePoints(
          question.difficulty,
          true,
          answer.timeSpent,
          question.timeLimit || 60
        );
        totalPoints += points;
      }
    });

    const score = new Score({
      user: req.user._id,
      quiz: quiz._id,
      score: correctCount,
      totalQuestions: quiz.questions.length,
      correctAnswers: correctCount,
      percentage,
      timeTaken,
      answers: detailedAnswers,
      difficulty,
      pointsEarned: totalPoints
    });

    await score.save();

    // Update user mastery and gamification
    await updateUserProgress(req.user._id, detailedAnswers, quiz, totalPoints);

    res.json({
      score: {
        correctAnswers: correctCount,
        totalQuestions: quiz.questions.length,
        percentage: Math.round(percentage),
        pointsEarned: totalPoints,
        timeTaken
      },
      answers: detailedAnswers.map(a => ({
        questionId: a.questionId,
        isCorrect: a.isCorrect
      }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

async function updateUserProgress(userId, answers, quiz, pointsEarned) {
  const User = require('../models/User');
  const user = await User.findById(userId);

  // Update points and level
  user.points += pointsEarned;
  user.level = Math.floor(user.points / 1000) + 1;

  // Update mastery for each topic
  answers.forEach((answer, index) => {
    const question = quiz.questions[index];
    if (!question) return;

    const topic = question.topic;
    if (!user.mastery.has(topic)) {
      user.mastery.set(topic, {
        difficulty: 'easy',
        correctAnswers: 0,
        totalAttempts: 0,
        lastScore: 0
      });
    }

    const mastery = user.mastery.get(topic);
    mastery.totalAttempts++;
    if (answer.isCorrect) {
      mastery.correctAnswers++;
    }
    mastery.lastScore = answer.isCorrect ? 1 : 0;

    // Adjust difficulty based on performance
    const accuracy = mastery.correctAnswers / mastery.totalAttempts;
    if (accuracy >= 0.8 && mastery.difficulty === 'easy') {
      mastery.difficulty = 'medium';
    } else if (accuracy >= 0.7 && mastery.difficulty === 'medium') {
      mastery.difficulty = 'hard';
    } else if (accuracy < 0.5 && mastery.difficulty === 'hard') {
      mastery.difficulty = 'medium';
    } else if (accuracy < 0.4 && mastery.difficulty === 'medium') {
      mastery.difficulty = 'easy';
    }
  });

  // Update streak
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastQuizDate = user.streak.lastQuizDate 
    ? new Date(user.streak.lastQuizDate).setHours(0, 0, 0, 0)
    : null;

  if (!lastQuizDate || lastQuizDate < today.getTime()) {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (lastQuizDate === yesterday.getTime()) {
      user.streak.current += 1;
    } else {
      user.streak.current = 1;
    }

    if (user.streak.current > user.streak.longest) {
      user.streak.longest = user.streak.current;
    }

    user.streak.lastQuizDate = new Date();
  }

  // Award badges
  const badges = [];
  if (user.streak.current >= 7 && !user.badges.includes('week-warrior')) {
    badges.push('week-warrior');
  }
  if (user.points >= 10000 && !user.badges.includes('master')) {
    badges.push('master');
  }
  if (user.level >= 10 && !user.badges.includes('expert')) {
    badges.push('expert');
  }

  user.badges = [...user.badges, ...badges];

  await user.save();
}

module.exports = router;

