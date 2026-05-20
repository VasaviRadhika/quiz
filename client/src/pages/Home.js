import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaRocket, FaTrophy, FaChartLine, FaGamepad } from 'react-icons/fa';
import './Home.css';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      <div className="hero-section">
        <h1 className="hero-title">Adaptive Learning Quiz</h1>
        <p className="hero-subtitle">
          Master new skills with our intelligent, gamified learning platform
        </p>
        {user ? (
          <div className="hero-actions">
            <Link to="/quizzes" className="btn btn-primary">
              <FaRocket /> Start Learning
            </Link>
            <Link to="/dashboard" className="btn btn-secondary">
              <FaChartLine /> View Dashboard
            </Link>
          </div>
        ) : (
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Login
            </Link>
          </div>
        )}
      </div>

      <div className="features-section">
        <h2>Why Choose Our Platform?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <FaGamepad className="feature-icon" />
            <h3>Gamified Learning</h3>
            <p>Earn points, unlock badges, and climb the leaderboard as you learn</p>
          </div>
          <div className="feature-card">
            <FaChartLine className="feature-icon" />
            <h3>Adaptive Intelligence</h3>
            <p>Questions adjust to your skill level for optimal learning</p>
          </div>
          <div className="feature-card">
            <FaTrophy className="feature-icon" />
            <h3>Track Progress</h3>
            <p>Monitor your performance with detailed analytics and insights</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

