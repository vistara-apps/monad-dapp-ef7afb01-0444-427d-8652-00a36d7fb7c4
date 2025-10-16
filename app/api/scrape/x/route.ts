/**
 * API Route: Scrape X (Twitter) for memecoin calls
 */

import { NextRequest, NextResponse } from 'next/server';
import { initializeXScraper } from '@/app/lib/scraping/x-scraper';
import { callStorage } from '@/app/lib/scraping/storage';

export async function GET(request: NextRequest) {
  try {
    const scraper = initializeXScraper();
    
    if (!scraper) {
      return NextResponse.json(
        { error: 'X scraper not configured. Please set X_BEARER_TOKEN environment variable.' },
        { status: 500 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const mode = searchParams.get('mode') || 'accounts'; // 'accounts' or 'keywords'
    const keywords = searchParams.get('keywords')?.split(',') || undefined;

    let calls;
    
    if (mode === 'keywords' && keywords) {
      calls = await scraper.monitorKeywords(keywords);
    } else {
      calls = await scraper.scrapeAllAccounts();
    }

    // Store the calls
    const storedCalls = await Promise.all(
      calls.map(call => callStorage.storeCall(call))
    );

    return NextResponse.json({
      success: true,
      count: storedCalls.length,
      calls: storedCalls,
    });
  } catch (error) {
    console.error('Error scraping X:', error);
    return NextResponse.json(
      { error: 'Failed to scrape X', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, maxResults = 50 } = body;

    if (!username) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    const scraper = initializeXScraper();
    
    if (!scraper) {
      return NextResponse.json(
        { error: 'X scraper not configured' },
        { status: 500 }
      );
    }

    const tweets = await scraper.fetchRecentTweets(username, maxResults);
    const calls = tweets
      .map(tweet => scraper.extractCallData(tweet, username))
      .filter((call): call is NonNullable<typeof call> => call !== null);

    // Store the calls
    const storedCalls = await Promise.all(
      calls.map(call => callStorage.storeCall(call))
    );

    return NextResponse.json({
      success: true,
      username,
      count: storedCalls.length,
      calls: storedCalls,
    });
  } catch (error) {
    console.error('Error scraping X account:', error);
    return NextResponse.json(
      { error: 'Failed to scrape X account', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
