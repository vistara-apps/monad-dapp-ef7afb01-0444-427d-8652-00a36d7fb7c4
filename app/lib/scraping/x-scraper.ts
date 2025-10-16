/**
 * X (Twitter) Scraping Service
 * Scrapes posts from X accounts for memecoin calls
 */

import { TwitterApi, TweetV2, TwitterApiReadOnly } from 'twitter-api-v2';
import { analyzeMemecoinSignals, ExtractedCallData, generateCallId } from './utils';

export interface XScraperConfig {
  bearerToken: string;
  accounts: string[]; // List of X usernames to monitor
}

export class XScraper {
  private client: TwitterApiReadOnly;
  private accounts: string[];

  constructor(config: XScraperConfig) {
    this.client = new TwitterApi(config.bearerToken).readOnly;
    this.accounts = config.accounts;
  }

  /**
   * Fetch recent tweets from monitored accounts
   */
  async fetchRecentTweets(username: string, maxResults: number = 100): Promise<TweetV2[]> {
    try {
      // Get user ID from username
      const user = await this.client.v2.userByUsername(username);
      
      if (!user.data) {
        console.error(`User ${username} not found`);
        return [];
      }

      // Fetch recent tweets
      const timeline = await this.client.v2.userTimeline(user.data.id, {
        max_results: maxResults,
        'tweet.fields': ['created_at', 'public_metrics', 'entities'],
        exclude: ['retweets', 'replies'],
      });

      return timeline.data.data || [];
    } catch (error) {
      console.error(`Error fetching tweets for ${username}:`, error);
      return [];
    }
  }

  /**
   * Search for tweets with memecoin keywords
   */
  async searchMemecoinTweets(query: string = 'memecoin OR call OR alpha OR "next 100x"', maxResults: number = 100): Promise<TweetV2[]> {
    try {
      const searchResults = await this.client.v2.search(query, {
        max_results: maxResults,
        'tweet.fields': ['created_at', 'author_id', 'public_metrics', 'entities'],
      });

      return searchResults.data.data || [];
    } catch (error) {
      console.error('Error searching tweets:', error);
      return [];
    }
  }

  /**
   * Extract call data from a tweet
   */
  extractCallData(tweet: TweetV2, username: string): ExtractedCallData | null {
    if (!tweet.text || !tweet.created_at) return null;

    const signals = analyzeMemecoinSignals(tweet.text);
    
    // Only process tweets with meaningful signals
    if (signals.score < 40) return null;

    return {
      timestamp: new Date(tweet.created_at).getTime(),
      callerName: username,
      platform: 'X',
      postLink: `https://twitter.com/${username}/status/${tweet.id}`,
      text: tweet.text,
      tickers: signals.tickers,
      contractAddresses: signals.contractAddresses,
      signals,
    };
  }

  /**
   * Scrape all monitored accounts for memecoin calls
   */
  async scrapeAllAccounts(): Promise<ExtractedCallData[]> {
    const allCalls: ExtractedCallData[] = [];

    for (const account of this.accounts) {
      try {
        const tweets = await this.fetchRecentTweets(account, 50);
        
        for (const tweet of tweets) {
          const callData = this.extractCallData(tweet, account);
          if (callData) {
            allCalls.push(callData);
          }
        }
      } catch (error) {
        console.error(`Error processing account ${account}:`, error);
      }
    }

    return allCalls;
  }

  /**
   * Monitor specific keywords and return matching calls
   */
  async monitorKeywords(keywords: string[] = ['memecoin', 'call', 'alpha', '100x']): Promise<ExtractedCallData[]> {
    const query = keywords.join(' OR ');
    const tweets = await this.searchMemecoinTweets(query, 100);
    const calls: ExtractedCallData[] = [];

    for (const tweet of tweets) {
      try {
        // Get tweet author username
        const author = await this.client.v2.user(tweet.author_id!);
        const username = author.data?.username || 'unknown';
        
        const callData = this.extractCallData(tweet, username);
        if (callData) {
          calls.push(callData);
        }
      } catch (error) {
        console.error('Error processing tweet:', error);
      }
    }

    return calls;
  }
}

/**
 * Initialize X scraper with environment variables
 */
export function initializeXScraper(): XScraper | null {
  const bearerToken = process.env.X_BEARER_TOKEN || process.env.TWITTER_BEARER_TOKEN;
  const accountsStr = process.env.X_MONITORED_ACCOUNTS;

  if (!bearerToken) {
    console.warn('X_BEARER_TOKEN not configured');
    return null;
  }

  const accounts = accountsStr ? accountsStr.split(',').map(a => a.trim()) : [];

  return new XScraper({
    bearerToken,
    accounts,
  });
}
