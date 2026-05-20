import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaClock, FaCheck, FaTimes } from 'react-icons/fa';
import './Quiz.css';

const Quiz = ({ adaptive }) => {
  const { id, category } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(600);
  const [quizStarted, setQuizStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const isAdaptive = adaptive || (typeof window !== 'undefined' && window.location.pathname.includes('/adaptive/'));

  useEffect(() => {
    fetchQuiz();
  }, [id, category, isAdaptive]);

  useEffect(() => {
    if (quizStarted && timeRemaining > 0 && !submitted) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && !submitted) {
      handleSubmit();
    }
  }, [timeRemaining, quizStarted, submitted]);

  const fetchQuiz = async () => {
    try {
      let res;
      if (isAdaptive && category) {
        res = await axios.get(`/api/quizzes/adaptive/${category}`);
      } else {
        res = await axios.get(`/api/quizzes/${id}`);
      }
      setQuiz(res.data);
      setTimeRemaining(res.data.timeLimit || 600);
    } catch (error) {
      console.error('Error fetching quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = () => {
    setQuizStarted(true);
    setTimeRemaining(quiz.timeLimit || 600);
  };

  const handleAnswerSelect = (index) => {
    if (submitted) return;
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer === null) return;

    const questionStartTime = answers[currentQuestion]?.startTime || Date.now();
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    const newAnswers = [...answers];
    newAnswers[currentQuestion] = {
      selectedAnswer,
      timeSpent,
      startTime: questionStartTime
    };
    setAnswers(newAnswers);

    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(newAnswers[currentQuestion + 1]?.selectedAnswer || null);
    } else {
      handleSubmit(newAnswers);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(answers[currentQuestion - 1]?.selectedAnswer || null);
    }
  };

  const handleSubmit = async (finalAnswers = null) => {
    if (submitted) return;
    
    const answersToSubmit = finalAnswers || answers;
    const startTime = answersToSubmit[0]?.startTime || Date.now();
    const totalTime = Math.floor((Date.now() - startTime) / 1000);

    setSubmitted(true);

    try {
      let res;
      if (isAdaptive && quiz) {
        res = await axios.post('/api/quizzes/adaptive/submit', {
          quizId: quiz._id,
          questions: quiz.questions,
          answers: answersToSubmit.map(a => ({
            selectedAnswer: a.selectedAnswer,
            timeSpent: a.timeSpent || 0
          })),
          timeTaken: totalTime
        });
      } else {
        res = await axios.post(`/api/quizzes/${id}/submit`, {
          answers: answersToSubmit.map(a => ({
            selectedAnswer: a.selectedAnswer,
            timeSpent: a.timeSpent || 0
          })),
          timeTaken: totalTime
        });
      }

      setResult(res.data);
    } catch (error) {
      console.error('Error submitting quiz:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="loading">Loading quiz...</div>;
  }

  if (!quiz) {
    return <div className="error">Quiz not found</div>;
  }

  if (!quizStarted) {
    return (
      <div className="quiz-start-screen">
        <div className="quiz-start-card">
          <h1>{quiz.title}</h1>
          <p>{quiz.description}</p>
          <div className="quiz-info-start">
            <p><FaClock /> Time Limit: {formatTime(quiz.timeLimit || 600)}</p>
            <p>Questions: {quiz.questions.length}</p>
          </div>
          <button onClick={startQuiz} className="btn btn-primary btn-large">
            Start Quiz
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="quiz-result-screen">
        <div className="quiz-result-card">
          <div className={`result-icon ${result.score.percentage >= 70 ? 'success' : 'warning'}`}>
            {result.score.percentage >= 70 ? <FaCheck /> : <FaTimes />}
          </div>
          <h1>Quiz Completed!</h1>
          <div className="result-stats">
            <div className="stat">
              <span className="stat-label">Score</span>
              <span className="stat-value">{result.score.percentage}%</span>
            </div>
            <div className="stat">
              <span className="stat-label">Correct</span>
              <span className="stat-value">{result.score.correctAnswers}/{result.score.totalQuestions}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Points Earned</span>
              <span className="stat-value">{result.score.pointsEarned}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Time Taken</span>
              <span className="stat-value">{formatTime(result.score.timeTaken)}</span>
            </div>
          </div>
          <div className="result-actions">
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
              Go to Dashboard
            </button>
            <button onClick={() => navigate('/quizzes')} className="btn btn-secondary">
              Take Another Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <div className="quiz-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <span>Question {currentQuestion + 1} of {quiz.questions.length}</span>
        </div>
        <div className="quiz-timer">
          <FaClock /> {formatTime(timeRemaining)}
        </div>
      </div>

      <div className="quiz-content">
        <div className="question-card">
          <h2 className="question-text">{question.question}</h2>
          <div className="options">
            {question.options.map((option, index) => (
              <button
                key={index}
                className={`option ${selectedAnswer === index ? 'selected' : ''}`}
                onClick={() => handleAnswerSelect(index)}
                disabled={submitted}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="quiz-navigation">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="btn btn-secondary"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={selectedAnswer === null}
            className="btn btn-primary"
          >
            {currentQuestion === quiz.questions.length - 1 ? 'Submit' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Quiz;

