/**
 * Initialize Telegram bot for monitoring
 * Run with: npx tsx scripts/init-telegram-bot.ts
 */

import { initializeTelegramScraper } from '../app/lib/scraping/telegram-scraper';
import { callStorage } from '../app/lib/scraping/storage';

async function main() {
  console.log('🤖 Initializing Telegram bot...\n');

  const scraper = initializeTelegramScraper();

  if (!scraper) {
    console.error('❌ Failed to initialize Telegram scraper');
    console.error('Please set TELEGRAM_BOT_TOKEN in your .env file');
    process.exit(1);
  }

  // Set up callback for detected calls
  scraper.setCallDetectedCallback(async (call) => {
    console.log('\n🎯 New memecoin call detected!');
    console.log('━'.repeat(80));
    console.log(`Platform: ${call.platform}`);
    console.log(`Caller: ${call.callerName}`);
    console.log(`Channel: ${call.channelName}`);
    console.log(`Timestamp: ${new Date(call.timestamp).toISOString()}`);
    console.log(`Text: ${call.text.substring(0, 100)}${call.text.length > 100 ? '...' : ''}`);
    console.log(`Tickers: ${call.tickers.join(', ') || 'None'}`);
    console.log(`Contracts: ${call.contractAddresses.join(', ') || 'None'}`);
    console.log(`Score: ${call.signals.score}/100`);
    console.log(`Link: ${call.postLink}`);
    console.log('━'.repeat(80));

    try {
      const stored = await callStorage.storeCall(call);
      console.log(`✅ Stored with ID: ${stored.call_id}\n`);
    } catch (error) {
      console.error('❌ Error storing call:', error);
    }
  });

  // Get bot info
  try {
    const botInfo = await scraper.getBotInfo();
    console.log('✅ Bot initialized successfully!');
    console.log(`   Bot Name: ${botInfo.first_name}`);
    console.log(`   Bot Username: @${botInfo.username}`);
    console.log(`   Bot ID: ${botInfo.id}\n`);
  } catch (error) {
    console.error('❌ Error getting bot info:', error);
    process.exit(1);
  }

  // Start monitoring
  console.log('👀 Starting to monitor channels...');
  console.log('📝 Make sure your bot is added to the channels you want to monitor');
  console.log('💡 The bot needs permission to read messages in groups/channels\n');
  console.log('Press Ctrl+C to stop\n');

  await scraper.startPolling();
}

// Run the script
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
