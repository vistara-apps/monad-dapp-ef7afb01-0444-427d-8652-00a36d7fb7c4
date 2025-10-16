/**
 * API Route: Get caller leaderboards and stats
 */

import { NextRequest, NextResponse } from 'next/server';
import { callStorage } from '@/app/lib/scraping/storage';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10');
    const callerId = searchParams.get('caller_id');

    if (callerId) {
      const caller = await callStorage.getCaller(callerId);
      
      if (!caller) {
        return NextResponse.json(
          { error: 'Caller not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        caller,
      });
    }

    const topCallers = await callStorage.getTopCallers(limit);

    return NextResponse.json({
      success: true,
      count: topCallers.length,
      callers: topCallers,
    });
  } catch (error) {
    console.error('Error fetching callers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch callers', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
