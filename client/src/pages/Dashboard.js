import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaTrophy, FaFire, FaMedal, FaChartLine, FaPlay } from 'react-icons/fa';
import './Dashboard.css';

const Dashboard = () => {
  const { user, fetchUser } = useAuth();
  const [recentScores, setRecentScores] = useState([]);
  const [gamification, setGamification] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [scoresRes, gamificationRes] = await Promise.all([
        axios.get('/api/scores/recent/5'),
        axios.get('/api/gamification/me')
      ]);
      setRecentScores(scoresRes.data);
      setGamification(gamificationRes.data);
      await fetchUser();
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">
      <h1>Dashboard</h1>

      <div className="dashboard-grid">
        <div className="stats-card">
          <h2>Your Stats</h2>
          <div className="stat-item">
            <FaTrophy className="stat-icon" />
            <div>
              <span className="stat-label">Points</span>
              <span className="stat-value">{user?.points || 0}</span>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-label">Level</span>
            <span className="stat-value">Level {user?.level || 1}</span>
          </div>
          {user?.streak && user.streak.current > 0 && (
            <div className="stat-item">
              <FaFire className="stat-icon" />
              <div>
                <span className="stat-label">Current Streak</span>
                <span className="stat-value">{user.streak.current} days</span>
              </div>
            </div>
          )}
          {gamification && (
            <div className="level-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${gamification.progressToNextLevel}%` }}
                ></div>
              </div>
              <span>Progress to Level {user.level + 1}</span>
            </div>
          )}
        </div>

        <div className="badges-card">
          <h2>Badges</h2>
          <div className="badges-grid">
            {gamification?.availableBadges?.map(badge => (
              <div
                key={badge.id}
                className={`badge ${badge.earned ? 'earned' : ''}`}
              >
                <FaMedal />
                <span>{badge.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="recent-scores-card">
          <h2>Recent Scores</h2>
          {recentScores.length > 0 ? (
            <div className="scores-list">
              {recentScores.map(score => (
                <div key={score._id} className="score-item">
                  <div className="score-info">
                    <h3>{score.quiz?.title || 'Quiz'}</h3>
                    <span className="score-date">
                      {new Date(score.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="score-result">
                    <span className={`score-percentage ${score.percentage >= 70 ? 'good' : score.percentage >= 50 ? 'medium' : 'poor'}`}>
                      {Math.round(score.percentage)}%
                    </span>
                    <span className="score-details">
                      {score.correctAnswers}/{score.totalQuestions}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-scores">No scores yet. Take your first quiz!</p>
          )}
        </div>

        <div className="quick-actions-card">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/quizzes" className="action-btn">
              <FaPlay /> Take a Quiz
            </Link>
            <Link to="/analytics" className="action-btn">
              <FaChartLine /> View Analytics
            </Link>
            <Link to="/leaderboard" className="action-btn">
              <FaTrophy /> Leaderboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

