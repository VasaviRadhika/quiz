import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaPlay, FaClock, FaQuestionCircle } from 'react-icons/fa';
import './QuizList.css';

const QuizList = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await axios.get('/api/quizzes');
      setQuizzes(res.data);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(quizzes.map(q => q.category))];
  const filteredQuizzes = category === 'all' 
    ? quizzes 
    : quizzes.filter(q => q.category === category);

  if (loading) {
    return <div className="loading">Loading quizzes...</div>;
  }

  return (
    <div className="quiz-list-container">
      <div className="quiz-list-header">
        <h1>Available Quizzes</h1>
        <div className="category-filter">
          <label>Category: </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="quizzes-grid">
        {filteredQuizzes.map(quiz => (
          <div key={quiz._id} className="quiz-card">
            <div className="quiz-card-header">
              <h3>{quiz.title}</h3>
              <span className="quiz-category">{quiz.category}</span>
            </div>
            <p className="quiz-description">{quiz.description}</p>
            <div className="quiz-info">
              <span><FaQuestionCircle /> {quiz.questions?.length || 0} Questions</span>
              <span><FaClock /> {Math.floor(quiz.timeLimit / 60)} min</span>
            </div>
            <div className="quiz-actions">
              <Link to={`/quiz/${quiz._id}`} className="btn btn-primary">
                <FaPlay /> Start Quiz
              </Link>
              <Link to={`/quizzes/adaptive/${quiz.category}`} className="btn btn-secondary">
                Adaptive Mode
              </Link>
            </div>
          </div>
        ))}
      </div>

      {filteredQuizzes.length === 0 && (
        <div className="no-quizzes">
          <p>No quizzes available in this category.</p>
        </div>
      )}
    </div>
  );
};

export default QuizList;

