import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaTrophy, FaMedal, FaAward } from 'react-icons/fa';
import './Leaderboard.css';

const Leaderboard = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get('/api/analytics/leaderboard?limit=20');
      setLeaderboard(res.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <FaTrophy className="rank-icon gold" />;
    if (rank === 2) return <FaMedal className="rank-icon silver" />;
    if (rank === 3) return <FaAward className="rank-icon bronze" />;
    return <span className="rank-number">{rank}</span>;
  };

  if (loading) {
    return <div className="loading">Loading leaderboard...</div>;
  }

  return (
    <div className="leaderboard-container">
      <h1>Leaderboard</h1>
      <div className="leaderboard-card">
        <div className="leaderboard-header">
          <span>Rank</span>
          <span>Player</span>
          <span>Points</span>
          <span>Level</span>
          <span>Streak</span>
        </div>
        <div className="leaderboard-list">
          {leaderboard.map((player, index) => (
            <div
              key={index}
              className={`leaderboard-item ${user && player.username === user.username ? 'current-user' : ''}`}
            >
              <div className="rank">{getRankIcon(player.rank)}</div>
              <div className="player-name">{player.username}</div>
              <div className="player-points">{player.points.toLocaleString()}</div>
              <div className="player-level">Level {player.level}</div>
              <div className="player-streak">
                {player.streak > 0 && <span className="streak-fire">🔥</span>}
                {player.streak}
              </div>
            </div>
          ))}
        </div>
        {leaderboard.length === 0 && (
          <div className="no-leaders">
            <p>No players yet. Be the first!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;

