# Adaptive Learning Quiz - MERN Stack Application

A comprehensive adaptive learning quiz platform with gamification, analytics, and interactive design built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

### 🎮 Gamification
- **Points System**: Earn points for correct answers
- **Levels**: Progress through levels based on points earned
- **Badges**: Unlock achievements and badges
- **Streaks**: Maintain daily quiz streaks
- **Leaderboard**: Compete with other users

### 🧠 Adaptive Learning
- **Intelligent Difficulty**: Questions adjust based on your performance
- **Topic Mastery**: Track mastery across different topics
- **Personalized Quizzes**: Get quizzes tailored to your skill level
- **Performance-Based Recommendations**: System suggests appropriate difficulty

### 📊 Analytics Dashboard
- **Performance Tracking**: View detailed analytics on your quiz performance
- **Category Analysis**: See how you perform in different categories
- **Difficulty Breakdown**: Track performance by difficulty level
- **Daily Trends**: Monitor your progress over time
- **Topic Mastery**: Visual representation of your mastery across topics

### 🎯 Interactive Design
- **Modern UI**: Beautiful, responsive design with smooth animations
- **Real-time Feedback**: Instant feedback on answers
- **Progress Tracking**: Visual progress bars and indicators
- **Timer**: Time-limited quizzes for added challenge

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend
- **React** 18
- **React Router** for navigation
- **Axios** for API calls
- **Recharts** for analytics visualization
- **React Icons** for icons
- **Framer Motion** for animations

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd quizz
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/adaptive-quiz
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   ```

4. **Seed the database** (optional)
   ```bash
   node server/seed.js
   ```

5. **Start the development servers**
   ```bash
   npm run dev
   ```
   This will start both the backend server (port 5000) and frontend development server (port 3000).

## Project Structure

```
quizz/
├── server/
│   ├── index.js              # Express server entry point
│   ├── models/               # MongoDB models
│   │   ├── User.js
│   │   ├── Quiz.js
│   │   └── Score.js
│   ├── routes/               # API routes
│   │   ├── auth.js
│   │   ├── quizzes.js
│   │   ├── scores.js
│   │   ├── analytics.js
│   │   └── gamification.js
│   ├── middleware/           # Express middleware
│   │   └── auth.js
│   └── utils/                # Utility functions
│       └── adaptiveLearning.js
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/            # Page components
│   │   ├── context/          # React context
│   │   └── App.js
│   └── package.json
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Quizzes
- `GET /api/quizzes` - Get all quizzes
- `GET /api/quizzes/:id` - Get quiz by ID
- `GET /api/quizzes/adaptive/:category` - Get adaptive quiz (protected)
- `POST /api/quizzes/:id/submit` - Submit quiz answers (protected)

### Scores
- `GET /api/scores/me` - Get user's scores (protected)
- `GET /api/scores/recent/:limit` - Get recent scores (protected)
- `GET /api/scores/best/:limit` - Get best scores (protected)

### Analytics
- `GET /api/analytics/me` - Get user analytics (protected)
- `GET /api/analytics/leaderboard` - Get leaderboard (protected)

### Gamification
- `GET /api/gamification/me` - Get gamification data (protected)

## Usage

1. **Register/Login**: Create an account or login
2. **Browse Quizzes**: View available quizzes by category
3. **Take Quiz**: Start a quiz and answer questions
4. **View Results**: See your score and points earned
5. **Check Dashboard**: View your stats, badges, and recent scores
6. **Analytics**: Explore detailed performance analytics
7. **Leaderboard**: See how you rank against other users

## Adaptive Learning Algorithm

The system adjusts question difficulty based on:
- User's historical performance
- Topic mastery level
- Recent quiz scores
- Answer accuracy patterns

Questions are filtered and recommended based on the user's current skill level, ensuring an optimal learning experience.

## Gamification Features

- **Points**: Earn 10-30 points per correct answer (based on difficulty)
- **Levels**: Level up every 1000 points
- **Badges**: Unlock badges for achievements (streaks, points, perfect scores)
- **Streaks**: Maintain daily quiz streaks
- **Leaderboard**: Compete globally

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC

## Future Enhancements

- [ ] Social features (share scores, challenge friends)
- [ ] More quiz categories
- [ ] Mobile app
- [ ] Offline mode
- [ ] Study mode
- [ ] Custom quiz creation
- [ ] AI-powered question generation

