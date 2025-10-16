/**
 * API Route: Get stored memecoin calls
 */

import { NextRequest, NextResponse } from 'next/server';
import { callStorage } from '@/app/lib/scraping/storage';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const platform = searchParams.get('platform') as 'Telegram' | 'X' | null;
    const ticker = searchParams.get('ticker');
    const limit = parseInt(searchParams.get('limit') || '50');

    let calls;

    if (ticker) {
      calls = await callStorage.getCallsByTicker(ticker);
    } else if (platform) {
      calls = await callStorage.getCallsByPlatform(platform);
    } else {
      calls = await callStorage.getRecentCalls(limit);
    }

    return NextResponse.json({
      success: true,
      count: calls.length,
      calls,
    });
  } catch (error) {
    console.error('Error fetching calls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch calls', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { call_id, status } = body;

    if (!call_id || !status) {
      return NextResponse.json(
        { error: 'call_id and status are required' },
        { status: 400 }
      );
    }

    if (!['active', 'rug_pulled', 'successful', 'failed'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be one of: active, rug_pulled, successful, failed' },
        { status: 400 }
      );
    }

    await callStorage.updateCallStatus(call_id, status);

    return NextResponse.json({
      success: true,
      message: 'Call status updated',
    });
  } catch (error) {
    console.error('Error updating call status:', error);
    return NextResponse.json(
      { error: 'Failed to update call status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
