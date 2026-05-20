import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './Analytics.css';

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe'];

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get('/api/analytics/me');
      setAnalytics(res.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  if (!analytics) {
    return <div className="error">No analytics data available</div>;
  }

  const categoryData = Object.entries(analytics.byCategory).map(([name, data]) => ({
    name,
    accuracy: Math.round(data.averageScore),
    quizzes: data.totalQuizzes
  }));

  const difficultyData = [
    {
      name: 'Easy',
      correct: analytics.byDifficulty.easy.correct,
      total: analytics.byDifficulty.easy.total,
      accuracy: analytics.byDifficulty.easy.total > 0
        ? Math.round((analytics.byDifficulty.easy.correct / analytics.byDifficulty.easy.total) * 100)
        : 0
    },
    {
      name: 'Medium',
      correct: analytics.byDifficulty.medium.correct,
      total: analytics.byDifficulty.medium.total,
      accuracy: analytics.byDifficulty.medium.total > 0
        ? Math.round((analytics.byDifficulty.medium.correct / analytics.byDifficulty.medium.total) * 100)
        : 0
    },
    {
      name: 'Hard',
      correct: analytics.byDifficulty.hard.correct,
      total: analytics.byDifficulty.hard.total,
      accuracy: analytics.byDifficulty.hard.total > 0
        ? Math.round((analytics.byDifficulty.hard.correct / analytics.byDifficulty.hard.total) * 100)
        : 0
    }
  ];

  const masteryData = Object.entries(analytics.mastery)
    .map(([name, data]) => ({
      name,
      value: Math.round(data.accuracy || 0)
    }))
    .filter(item => item.value > 0);

  return (
    <div className="analytics-container">
      <h1>Analytics Dashboard</h1>

      <div className="analytics-overview">
        <div className="overview-card">
          <h3>Overall Accuracy</h3>
          <div className="overview-value">{Math.round(analytics.overall.overallAccuracy)}%</div>
        </div>
        <div className="overview-card">
          <h3>Total Quizzes</h3>
          <div className="overview-value">{analytics.overall.totalQuizzes}</div>
        </div>
        <div className="overview-card">
          <h3>Total Points</h3>
          <div className="overview-value">{analytics.overall.totalPoints}</div>
        </div>
        <div className="overview-card">
          <h3>Current Level</h3>
          <div className="overview-value">Level {analytics.overall.level}</div>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="chart-card">
          <h2>Performance by Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="accuracy" fill="#667eea" name="Accuracy %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h2>Performance by Difficulty</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={difficultyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="accuracy" fill="#764ba2" name="Accuracy %" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {analytics.dailyPerformance.length > 0 && (
          <div className="chart-card">
            <h2>Daily Performance (Last 30 Days)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.dailyPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#667eea"
                  name="Accuracy %"
                />
                <Line
                  type="monotone"
                  dataKey="points"
                  stroke="#764ba2"
                  name="Points"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {masteryData.length > 0 && (
          <div className="chart-card">
            <h2>Topic Mastery</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={masteryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {masteryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;

