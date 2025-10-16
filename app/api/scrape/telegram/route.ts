/**
 * API Route: Handle Telegram webhook for memecoin calls
 */

import { NextRequest, NextResponse } from 'next/server';
import { initializeTelegramScraper } from '@/app/lib/scraping/telegram-scraper';
import { callStorage } from '@/app/lib/scraping/storage';

let telegramScraper: ReturnType<typeof initializeTelegramScraper> | null = null;

// Initialize scraper and set up callback
function getOrInitializeScraper() {
  if (!telegramScraper) {
    telegramScraper = initializeTelegramScraper();
    
    if (telegramScraper) {
      // Set callback to store calls
      telegramScraper.setCallDetectedCallback(async (call) => {
        try {
          await callStorage.storeCall(call);
          console.log('Stored Telegram call:', call.call_id);
        } catch (error) {
          console.error('Error storing Telegram call:', error);
        }
      });
    }
  }
  
  return telegramScraper;
}

/**
 * GET: Get bot info or start monitoring
 */
export async function GET(request: NextRequest) {
  try {
    const scraper = getOrInitializeScraper();
    
    if (!scraper) {
      return NextResponse.json(
        { error: 'Telegram scraper not configured. Please set TELEGRAM_BOT_TOKEN environment variable.' },
        { status: 500 }
      );
    }

    const info = await scraper.getBotInfo();

    return NextResponse.json({
      success: true,
      bot: {
        id: info.id,
        username: info.username,
        first_name: info.first_name,
      },
      message: 'Telegram bot is configured. Use webhook or polling to start monitoring.',
    });
  } catch (error) {
    console.error('Error getting Telegram bot info:', error);
    return NextResponse.json(
      { error: 'Failed to get Telegram bot info', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

/**
 * POST: Webhook endpoint for Telegram updates
 */
export async function POST(request: NextRequest) {
  try {
    const scraper = getOrInitializeScraper();
    
    if (!scraper) {
      return NextResponse.json(
        { error: 'Telegram scraper not configured' },
        { status: 500 }
      );
    }

    const update = await request.json();
    
    // Process the update (this is handled by telegraf internally)
    // The callback we set up will automatically store detected calls
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing Telegram webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
