/**
 * Telegram Scraping Service
 * Monitors Telegram groups and channels for memecoin calls
 */

import { Telegraf, Context } from 'telegraf';
import { Message, Update } from 'telegraf/typings/core/types/typegram';
import { analyzeMemecoinSignals, ExtractedCallData, generateCallId } from './utils';

export interface TelegramScraperConfig {
  botToken: string;
  channels: string[]; // List of channel/group usernames or IDs to monitor
  webhookUrl?: string; // Optional webhook URL for production
}

export interface TelegramCallData extends ExtractedCallData {
  channelId: string;
  channelName: string;
  messageId: number;
}

export class TelegramScraper {
  private bot: Telegraf;
  private channels: string[];
  private onCallDetected?: (call: TelegramCallData) => void;

  constructor(config: TelegramScraperConfig) {
    this.bot = new Telegraf(config.botToken);
    this.channels = config.channels;
    this.setupMessageHandler();
  }

  /**
   * Set callback for when a memecoin call is detected
   */
  setCallDetectedCallback(callback: (call: TelegramCallData) => void) {
    this.onCallDetected = callback;
  }

  /**
   * Setup message handler to process incoming messages
   */
  private setupMessageHandler() {
    this.bot.on('message', async (ctx: Context) => {
      try {
        await this.processMessage(ctx);
      } catch (error) {
        console.error('Error processing Telegram message:', error);
      }
    });

    this.bot.on('channel_post', async (ctx: Context) => {
      try {
        await this.processChannelPost(ctx);
      } catch (error) {
        console.error('Error processing Telegram channel post:', error);
      }
    });
  }

  /**
   * Process incoming message from a group
   */
  private async processMessage(ctx: Context) {
    const message = ctx.message;
    if (!message || !('text' in message)) return;

    const text = message.text;
    const signals = analyzeMemecoinSignals(text);

    // Only process messages with meaningful signals
    if (signals.score < 40) return;

    const chat = ctx.chat;
    const from = message.from;

    const callData: TelegramCallData = {
      timestamp: message.date * 1000,
      callerName: from?.username || from?.first_name || 'Unknown',
      platform: 'Telegram',
      postLink: this.generateMessageLink(chat.id.toString(), message.message_id),
      text,
      tickers: signals.tickers,
      contractAddresses: signals.contractAddresses,
      signals,
      channelId: chat.id.toString(),
      channelName: 'title' in chat ? chat.title : 'username' in chat ? chat.username || 'Unknown' : 'Unknown',
      messageId: message.message_id,
    };

    // Trigger callback if set
    if (this.onCallDetected) {
      this.onCallDetected(callData);
    }
  }

  /**
   * Process channel post
   */
  private async processChannelPost(ctx: Context) {
    const post = ctx.channelPost;
    if (!post || !('text' in post)) return;

    const text = post.text;
    const signals = analyzeMemecoinSignals(text);

    // Only process posts with meaningful signals
    if (signals.score < 40) return;

    const chat = ctx.chat;

    const callData: TelegramCallData = {
      timestamp: post.date * 1000,
      callerName: 'title' in chat ? chat.title : 'username' in chat ? chat.username || 'Unknown' : 'Unknown',
      platform: 'Telegram',
      postLink: this.generateMessageLink(chat.id.toString(), post.message_id),
      text,
      tickers: signals.tickers,
      contractAddresses: signals.contractAddresses,
      signals,
      channelId: chat.id.toString(),
      channelName: 'title' in chat ? chat.title : 'username' in chat ? chat.username || 'Unknown' : 'Unknown',
      messageId: post.message_id,
    };

    // Trigger callback if set
    if (this.onCallDetected) {
      this.onCallDetected(callData);
    }
  }

  /**
   * Generate message link
   */
  private generateMessageLink(chatId: string, messageId: number): string {
    // For public channels, we can construct a direct link
    // For private groups, link format is different
    if (chatId.startsWith('-100')) {
      // Channel ID format
      const channelId = chatId.substring(4);
      return `https://t.me/c/${channelId}/${messageId}`;
    }
    return `tg://resolve?domain=${chatId}&post=${messageId}`;
  }

  /**
   * Fetch channel history (limited by Telegram Bot API)
   */
  async fetchChannelHistory(channelUsername: string, limit: number = 100): Promise<TelegramCallData[]> {
    const calls: TelegramCallData[] = [];
    
    try {
      // Note: Bot API has limitations on fetching message history
      // This is a placeholder for the implementation
      // In production, you might need to use MTProto or Telegram Client API
      console.warn('Fetching channel history is limited with Bot API');
      console.warn('Consider using Telegram Client API (MTProto) for better history access');
      
      // For now, we rely on real-time monitoring
      return calls;
    } catch (error) {
      console.error(`Error fetching channel history for ${channelUsername}:`, error);
      return calls;
    }
  }

  /**
   * Start the bot (polling mode)
   */
  async startPolling() {
    try {
      console.log('Starting Telegram bot in polling mode...');
      await this.bot.launch();
      console.log('Telegram bot started successfully');
      
      // Graceful stop
      process.once('SIGINT', () => this.bot.stop('SIGINT'));
      process.once('SIGTERM', () => this.bot.stop('SIGTERM'));
    } catch (error) {
      console.error('Error starting Telegram bot:', error);
      throw error;
    }
  }

  /**
   * Start the bot with webhook (for production)
   */
  async startWebhook(webhookUrl: string, port: number = 3001) {
    try {
      console.log(`Starting Telegram bot with webhook: ${webhookUrl}`);
      
      // Set webhook
      await this.bot.telegram.setWebhook(webhookUrl);
      
      // Start webhook
      await this.bot.launch({
        webhook: {
          domain: webhookUrl,
          port,
        },
      });
      
      console.log('Telegram bot webhook started successfully');
      
      // Graceful stop
      process.once('SIGINT', () => this.bot.stop('SIGINT'));
      process.once('SIGTERM', () => this.bot.stop('SIGTERM'));
    } catch (error) {
      console.error('Error starting Telegram webhook:', error);
      throw error;
    }
  }

  /**
   * Stop the bot
   */
  async stop() {
    await this.bot.stop();
  }

  /**
   * Get bot info
   */
  async getBotInfo() {
    return await this.bot.telegram.getMe();
  }
}

/**
 * Initialize Telegram scraper with environment variables
 */
export function initializeTelegramScraper(): TelegramScraper | null {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const channelsStr = process.env.TELEGRAM_MONITORED_CHANNELS;
  const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL;

  if (!botToken) {
    console.warn('TELEGRAM_BOT_TOKEN not configured');
    return null;
  }

  const channels = channelsStr ? channelsStr.split(',').map(c => c.trim()) : [];

  return new TelegramScraper({
    botToken,
    channels,
    webhookUrl,
  });
}
