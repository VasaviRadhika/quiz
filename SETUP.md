# Setup Guide

## Quick Start

1. **Install MongoDB**
   - Download and install MongoDB from https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas

2. **Install Dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure Environment**
   - Copy `.env.example` to `.env`
   - Update `MONGODB_URI` with your MongoDB connection string
   - Update `JWT_SECRET` with a secure random string

4. **Seed Database (Optional)**
   ```bash
   node server/seed.js
   ```
   This will populate the database with sample quizzes.

5. **Start Development Servers**
   ```bash
   npm run dev
   ```
   - Backend runs on http://localhost:5000
   - Frontend runs on http://localhost:3000

## MongoDB Setup

### Local MongoDB
```env
MONGODB_URI=mongodb://localhost:27017/adaptive-quiz
```

### MongoDB Atlas (Cloud)
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get your connection string
4. Update `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/adaptive-quiz
```

## Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:
- Backend: Change `PORT` in `.env`
- Frontend: Set `PORT=3001` in `client/.env` or use `PORT=3001 npm start` in client directory

### MongoDB Connection Issues
- Ensure MongoDB is running (local) or connection string is correct (Atlas)
- Check firewall settings if using cloud MongoDB
- Verify network access in MongoDB Atlas if using cloud

### Module Not Found Errors
- Run `npm install` in root directory
- Run `npm install` in `client` directory
- Delete `node_modules` and reinstall if issues persist

## Production Build

1. **Build Frontend**
   ```bash
   cd client
   npm run build
   ```

2. **Serve Production Build**
   - The `build` folder contains the production-ready React app
   - Serve it with a static file server or configure Express to serve it

3. **Environment Variables**
   - Set production environment variables
   - Use a secure `JWT_SECRET`
   - Use a production MongoDB connection string

## Features to Test

1. **Registration/Login**: Create an account and login
2. **Quiz Taking**: Browse and take quizzes
3. **Adaptive Mode**: Try adaptive quizzes that adjust to your level
4. **Dashboard**: View your stats, badges, and recent scores
5. **Analytics**: Check your performance analytics
6. **Leaderboard**: See how you rank

## API Testing

You can test the API using:
- Postman
- curl
- Browser (for GET requests)
- Frontend application

Example API call:
```bash
# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

