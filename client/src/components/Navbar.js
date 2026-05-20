import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaTrophy, FaChartLine, FaHome, FaSignOutAlt, FaUser } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <FaTrophy /> QuizMaster
        </Link>
        
        {user && (
          <div className="navbar-user-info">
            <span className="user-points">
              <FaTrophy /> {user.points || 0} pts
            </span>
            <span className="user-level">Level {user.level || 1}</span>
            {user.streak && user.streak.current > 0 && (
              <span className="user-streak">🔥 {user.streak.current}</span>
            )}
          </div>
        )}

        <ul className="navbar-menu">
          {user ? (
            <>
              <li><Link to="/dashboard"><FaHome /> Dashboard</Link></li>
              <li><Link to="/quizzes">Quizzes</Link></li>
              <li><Link to="/analytics"><FaChartLine /> Analytics</Link></li>
              <li><Link to="/leaderboard"><FaTrophy /> Leaderboard</Link></li>
              <li className="user-menu">
                <FaUser /> {user.username}
                <button onClick={handleLogout} className="logout-btn">
                  <FaSignOutAlt /> Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;

