// Adaptive learning algorithm
// Adjusts difficulty based on user performance

const calculateDifficulty = (userMastery, topic) => {
  if (!userMastery || !userMastery.has(topic)) {
    return 'easy'; // Start with easy for new topics
  }

  const mastery = userMastery.get(topic);
  const accuracy = mastery.totalAttempts > 0 
    ? mastery.correctAnswers / mastery.totalAttempts 
    : 0;

  // Adjust difficulty based on accuracy
  if (accuracy >= 0.8 && mastery.difficulty === 'easy') {
    return 'medium';
  } else if (accuracy >= 0.7 && mastery.difficulty === 'medium') {
    return 'hard';
  } else if (accuracy < 0.5 && mastery.difficulty === 'hard') {
    return 'medium';
  } else if (accuracy < 0.4 && mastery.difficulty === 'medium') {
    return 'easy';
  }

  return mastery.difficulty || 'easy';
};

const getNextDifficulty = (currentDifficulty, isCorrect, consecutiveCorrect) => {
  if (isCorrect && consecutiveCorrect >= 2) {
    if (currentDifficulty === 'easy') return 'medium';
    if (currentDifficulty === 'medium') return 'hard';
  } else if (!isCorrect && consecutiveCorrect <= -2) {
    if (currentDifficulty === 'hard') return 'medium';
    if (currentDifficulty === 'medium') return 'easy';
  }
  return currentDifficulty;
};

const calculatePoints = (difficulty, isCorrect, timeSpent, timeLimit) => {
  let basePoints = {
    easy: 10,
    medium: 20,
    hard: 30
  }[difficulty] || 10;

  if (!isCorrect) {
    return 0;
  }

  // Bonus for quick answers
  const timeBonus = timeSpent < timeLimit * 0.3 ? basePoints * 0.2 : 0;
  
  return Math.round(basePoints + timeBonus);
};

module.exports = {
  calculateDifficulty,
  getNextDifficulty,
  calculatePoints
};

