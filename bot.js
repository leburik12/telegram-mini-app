import dotenv from 'dotenv';
dotenv.config();

import { Telegraf } from 'telegraf';
import axios from 'axios';

// initialize bot with telegram Bot Token
const bot = new Telegraf(process.env.BOT_TOKEN);

// Mini App URL and Backend API URL
// we use ngrok for https
const MINI_APP_URL = process.env.MINI_APP_URL || 'http://localhost:3000';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

// /start command: welcome message with Mini App button
bot.command('start', (ctx) => {

  const miniAppWithUrl = new URL(MINI_APP_URL);
  
  // add the backend URL as a search parameter to the Mini App URL
  miniAppWithUrl.searchParams.set('backendUrl', BACKEND_URL);

  ctx.reply('Welcome to the Micro Status Board! Share your thoughts via the Mini App.', {
    reply_markup: {
      inline_keyboard: [
        // use the new URL with the search parameter
        [{ text: 'Open Mini App', web_app: { url: miniAppWithUrl.toString() } }],
      ],
    },
  });
});

bot.command('latest', async (ctx) => {
  try {
    const response = await axios.get(`${BACKEND_URL}/latest`);
    
    if (!response.data || response.data.length === 0) {
      return ctx.reply('No statuses yet. Be the first to post one!');
    }
    
    const statusList = response.data.map((s, i) => 
      `${i+1}. ${s.name}: ${s.status}\n ${new Date(s.timestamp).toLocaleString()}`
    ).join('\n\n');
    
    ctx.reply(` Latest Statuses:\n\n${statusList}`);
    
  } catch (error) {
    console.error('Error in /latest command:', error);
    ctx.reply('Could not fetch statuses. Please try again later.');
  }
});

// Start the bot
bot.launch().then(() => {
  console.log('Bot is running...');
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));