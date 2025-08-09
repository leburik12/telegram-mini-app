fullstack Telegram Bot

A fullstack Telegram bot project including:
    A Telegram bot backend (bot.js)
    A REST API backend (src/backend)
    A Telegram Mini App frontend (src/mini-app)
    Uses Ngrok for exposing local servers securely over HTTPS

Features
    Telegram bot interacts with users via commands and buttons.
    Mini App served from src/mini-app handles user interactions inside Telegram Web App.
    Backend API provides endpoints for bot and mini app data.
    Ngrok tunnels provide HTTPS URLs required by Telegram for bot and Mini App URLs.
    Commands to register Mini App URL dynamically via bot commands.

Project Structure
.
├── bot.js                  # Telegram bot standalone server
├── src
│   ├── backend             # Express backend API server
│   └── mini-app            # Mini App server serving frontend assets
├── .env                    # Environment variables
├── package.json            # Project dependencies and scripts
└── README.md 

Environment Variables
Create a .env file in the root with:
    BOT_TOKEN=your_telegram_bot_token
    BACKEND_URL=https://your-ngrok-backend-url
    MINI_APP_URL=https://your-ngrok-miniapp-url
    MINI_APP_PORT=3000
    BACKEND_PORT=3001

BOT_TOKEN — Your Telegram bot token from BotFather.
BACKEND_URL — Ngrok HTTPS URL exposing your backend server.
MINI_APP_URL — Ngrok HTTPS URL exposing your mini app server.
MINI_APP_PORT & BACKEND_PORT — Local ports used for mini app and backend.

Setup & Running
1. Install dependencies
npm install

Start Ngrok tunnels
Expose your local servers with Ngrok to get HTTPS URLs for Telegram:
ngrok http 3000    # For Mini App
ngrok http 3001    # For Backend API

Copy the HTTPS URLs and update your .env accordingly.
3. Start backend and bot
You can start each service separately:
npm run start:backend
npm run start:bot
npm run start:frontend

Telegram Bot Commands
/start
    Sends a welcome message to the user.
    Includes a button that opens the Telegram Mini App.

/latest
    Shows the last 3 public status updates submitted by any user.
    Helps users see what others are currently sharing.

/mystatus (Bonus - Optional)
    Shows the last 3 personal status updates posted by the requesting user.
    Lets users review their own recent updates.
