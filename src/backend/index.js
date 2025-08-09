import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { Telegraf } from 'telegraf';
import storage from './storage.js';

const { saveStatus, getLatestStatuses, getUserStatuses } = storage;

const bot = new Telegraf(process.env.BOT_TOKEN);
const app = express();
const PORT = process.env.BACKEND_PORT || 3001;

// Enhanced CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      process.env.MINI_APP_URL,
      'https://5dadf7839053.ngrok-free.app', // Your actual backend URL
      'https://27117c2f5011.ngrok-free.app', // Your mini-app URL
      'http://localhost:3000', // For local testing
      'https://web.telegram.org' // Telegram's origin
    ];
    
    if (allowedOrigins.some(allowed => origin.startsWith(allowed))) {
      callback(null, true);
    } else {
      console.log('CORS blocked for origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Telegram-Init-Data'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: Date.now() });
});

// In your /status endpoint
app.post('/status', async (req, res) => {
  console.log('Received POST data:', req.body); // Debug log
  
  const { userId, name, status } = req.body;

  if (!userId || !status?.trim()) {
    console.log('Validation failed - missing fields');
    return res.status(400).json({ error: 'Missing userId or status' });
  }

  try {
    // Save to storage
    saveStatus({ 
      userId, 
      name: name || 'Anonymous', 
      status: status.trim() 
    });

    // Try to send confirmation (but don't fail if this doesn't work)
    try {
      await bot.telegram.sendMessage(userId, `✅ Status posted: "${status.trim()}"`);
    } catch (botError) {
      console.log('Could not send Telegram confirmation:', botError.message);
    }
    
    res.status(201).json({ 
      success: true,
      message: 'Status posted'
    });
    
  } catch (error) {
    console.error('Error saving status:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

app.get('/latest', (req, res) => {
  try {
    const latest = getLatestStatuses();
    console.log('Returning latest statuses:', latest); // Debug log
    
    if (!latest || latest.length === 0) {
      return res.status(200).json([]);
    }
    
    res.json(latest);
  } catch (error) {
    console.error('Error getting latest:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /mystatus
app.get('/mystatus', (req, res) => {
  const { userId } = req.query;
  console.log('Fetching statuses for user:', userId);
  
  if (!userId) {
    return res.status(400).json({ 
      error: 'userId is required',
      example: '/mystatus?userId=12345'
    });
  }
  
  try {
    const statuses = getUserStatuses(userId);
    res.json(statuses);
  } catch (error) {
    console.error('Error getting user statuses:', error);
    res.status(500).json({ error: 'Failed to fetch user statuses' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Allowed CORS origins:`);
  console.log(`- ${process.env.MINI_APP_URL}`);
  console.log(`- https://your-ngrok-url.ngrok.io`);
  console.log(`- http://localhost:3000`);
});

// Handle process termination
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});