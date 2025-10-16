# Memecoin Call Scraping Setup

This guide explains how to set up and use the automated memecoin call scraping functionality for X (Twitter) and Telegram.

## Overview

The scraping system monitors social media platforms for memecoin calls by:
- Detecting keywords like "call," "buy," "alpha," "next 100x"
- Extracting coin tickers (e.g., $DOGE, $PEPE, $BOME)
- Identifying contract addresses
- Storing call data with timestamps, caller info, and platform links

## Prerequisites

### 1. X (Twitter) API Access

1. Create a Twitter Developer account at https://developer.twitter.com
2. Create a new App in the Developer Portal
3. Generate a Bearer Token
4. Add the token to `.env` as `X_BEARER_TOKEN`

### 2. Telegram Bot

1. Message [@BotFather](https://t.me/BotFather) on Telegram
2. Create a new bot with `/newbot` command
3. Copy the bot token
4. Add the token to `.env` as `TELEGRAM_BOT_TOKEN`
5. Add your bot to the Telegram groups/channels you want to monitor
6. Make sure the bot has permission to read messages

## Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Configure your environment variables:
   ```env
   X_BEARER_TOKEN=your_actual_bearer_token
   X_MONITORED_ACCOUNTS=username1,username2
   
   TELEGRAM_BOT_TOKEN=your_bot_token
   TELEGRAM_MONITORED_CHANNELS=@channel1,@channel2
   ```

## API Endpoints

### X (Twitter) Scraping

#### Scrape Monitored Accounts
```bash
GET /api/scrape/x?mode=accounts
```

#### Search by Keywords
```bash
GET /api/scrape/x?mode=keywords&keywords=memecoin,alpha,100x
```

#### Scrape Specific Account
```bash
POST /api/scrape/x
Content-Type: application/json

{
  "username": "crypto_caller",
  "maxResults": 50
}
```

### Telegram Scraping

#### Get Bot Info
```bash
GET /api/scrape/telegram
```

#### Webhook Endpoint (for Telegram updates)
```bash
POST /api/scrape/telegram
```

Note: For Telegram, you need to either:
- Run the bot in polling mode (development)
- Set up a webhook (production)

### Get Stored Calls

#### Get Recent Calls
```bash
GET /api/scrape/calls?limit=50
```

#### Filter by Platform
```bash
GET /api/scrape/calls?platform=X
GET /api/scrape/calls?platform=Telegram
```

#### Filter by Ticker
```bash
GET /api/scrape/calls?ticker=PEPE
```

#### Update Call Status
```bash
POST /api/scrape/calls
Content-Type: application/json

{
  "call_id": "X_username_timestamp",
  "status": "successful" // or "failed", "rug_pulled", "active"
}
```

### Get Caller Leaderboards

#### Get Top Callers
```bash
GET /api/scrape/callers?limit=10
```

#### Get Specific Caller
```bash
GET /api/scrape/callers?caller_id=X_username
```

## Running the Scraper

### Development Mode (Polling)

For Telegram, you can run a separate process to poll for messages:

```typescript
// scripts/start-telegram-bot.ts
import { initializeTelegramScraper } from '@/app/lib/scraping/telegram-scraper';
import { callStorage } from '@/app/lib/scraping/storage';

const scraper = initializeTelegramScraper();

if (scraper) {
  scraper.setCallDetectedCallback(async (call) => {
    await callStorage.storeCall(call);
    console.log('New call detected:', call);
  });
  
  scraper.startPolling();
}
```

### Production Mode (Webhook)

For production, set up a webhook:

1. Deploy your app to a public URL
2. Set `TELEGRAM_WEBHOOK_URL` in `.env`
3. The webhook will be automatically configured at `/api/scrape/telegram`

## Signal Detection

The system uses a scoring algorithm to determine if a post contains a memecoin call:

- **Keywords detected** (+30 points): call, buy, alpha, 100x, moon, gem, etc.
- **Tickers found** (+40 points): $DOGE, $PEPE, $BOME format
- **Contract addresses** (+30 points): 0x... format
- **Bonus** (+10-20 points): Multiple signals present

Minimum score for storage: **40/100**

## Data Model

### Extracted Call Data
```typescript
{
  timestamp: number;           // Unix timestamp
  callerName: string;         // Username/handle
  platform: 'Telegram' | 'X'; // Platform
  postLink: string;           // Link to original post
  text: string;               // Post content
  tickers: string[];          // Detected tickers
  contractAddresses: string[]; // Detected contract addresses
  signals: {
    hasKeywords: boolean;
    tickers: string[];
    contractAddresses: string[];
    score: number;            // 0-100 confidence score
  }
}
```

### Stored Call
```typescript
{
  call_id: string;
  caller_id: string;
  verified_on_chain: boolean;
  status: 'active' | 'rug_pulled' | 'successful' | 'failed';
  // ... plus all ExtractedCallData fields
}
```

## Example Usage

### Scrape X for calls
```bash
curl http://localhost:3000/api/scrape/x?mode=keywords&keywords=memecoin,call,alpha
```

### Get recent calls
```bash
curl http://localhost:3000/api/scrape/calls?limit=10
```

### Get top callers
```bash
curl http://localhost:3000/api/scrape/callers?limit=5
```

## Next Steps

1. **Database Integration**: Replace in-memory storage with a persistent database (PostgreSQL, MongoDB)
2. **On-chain Verification**: Integrate with Monad RPC to verify contract deployments
3. **Real-time Updates**: Add WebSocket support for live call feeds
4. **Advanced Analytics**: Calculate price performance and rug detection
5. **Scheduled Scraping**: Set up cron jobs for regular scraping

## Troubleshooting

### X API Issues
- Verify your Bearer Token is valid
- Check rate limits (Twitter has strict limits)
- Ensure monitored accounts are public

### Telegram Issues
- Ensure bot is added to groups/channels
- Check bot has message read permissions
- For private groups, bot must be admin

### Storage Issues
- Current implementation uses in-memory storage
- Data will be lost on server restart
- Implement persistent storage for production

## Security Notes

- Never commit `.env` file to git
- Keep API tokens secure
- Use webhook with HTTPS in production
- Implement rate limiting on API endpoints
- Validate and sanitize all input data
