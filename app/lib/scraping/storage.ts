/**
 * Data storage service for memecoin calls
 */

import { MemecoinCall, Caller } from '@/app/types';
import { ExtractedCallData } from './utils';

export interface StoredCall extends ExtractedCallData {
  call_id: string;
  caller_id: string;
  verified_on_chain: boolean;
  status: 'active' | 'rug_pulled' | 'successful' | 'failed';
}

/**
 * In-memory storage (replace with database in production)
 */
class CallStorage {
  private calls: Map<string, StoredCall> = new Map();
  private callers: Map<string, Caller> = new Map();

  /**
   * Store a new call
   */
  async storeCall(callData: ExtractedCallData): Promise<StoredCall> {
    const callerId = this.getOrCreateCaller(callData.callerName, callData.platform);
    
    const storedCall: StoredCall = {
      ...callData,
      call_id: `${callData.platform}_${callData.callerName}_${callData.timestamp}`,
      caller_id: callerId,
      verified_on_chain: false,
      status: 'active',
    };

    this.calls.set(storedCall.call_id, storedCall);
    
    // Update caller stats
    await this.updateCallerStats(callerId);

    return storedCall;
  }

  /**
   * Get or create caller
   */
  private getOrCreateCaller(handle: string, platform: 'Telegram' | 'X'): string {
    const callerId = `${platform}_${handle}`;
    
    if (!this.callers.has(callerId)) {
      const caller: Caller = {
        caller_id: callerId,
        platform,
        handle,
        reputation_score: 0,
        total_calls: 0,
        successful_calls: 0,
        failed_calls: 0,
        rug_pull_calls: 0,
        average_price_increase_pct: 0,
        average_liquidity_duration: 0,
      };
      
      this.callers.set(callerId, caller);
    }
    
    return callerId;
  }

  /**
   * Update caller statistics
   */
  private async updateCallerStats(callerId: string) {
    const caller = this.callers.get(callerId);
    if (!caller) return;

    const callerCalls = Array.from(this.calls.values()).filter(
      call => call.caller_id === callerId
    );

    caller.total_calls = callerCalls.length;
    caller.successful_calls = callerCalls.filter(c => c.status === 'successful').length;
    caller.failed_calls = callerCalls.filter(c => c.status === 'failed').length;
    caller.rug_pull_calls = callerCalls.filter(c => c.status === 'rug_pulled').length;

    // Calculate reputation score (0-100)
    const successRate = caller.total_calls > 0 
      ? caller.successful_calls / caller.total_calls 
      : 0;
    const rugRate = caller.total_calls > 0 
      ? caller.rug_pull_calls / caller.total_calls 
      : 0;
    
    caller.reputation_score = Math.max(0, Math.round(
      (successRate * 100) - (rugRate * 50)
    ));
  }

  /**
   * Get all calls
   */
  async getAllCalls(): Promise<StoredCall[]> {
    return Array.from(this.calls.values());
  }

  /**
   * Get calls by platform
   */
  async getCallsByPlatform(platform: 'Telegram' | 'X'): Promise<StoredCall[]> {
    return Array.from(this.calls.values()).filter(call => call.platform === platform);
  }

  /**
   * Get calls by ticker
   */
  async getCallsByTicker(ticker: string): Promise<StoredCall[]> {
    return Array.from(this.calls.values()).filter(call => 
      call.tickers.includes(ticker.toUpperCase())
    );
  }

  /**
   * Get recent calls
   */
  async getRecentCalls(limit: number = 50): Promise<StoredCall[]> {
    return Array.from(this.calls.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  /**
   * Get all callers
   */
  async getAllCallers(): Promise<Caller[]> {
    return Array.from(this.callers.values());
  }

  /**
   * Get caller by ID
   */
  async getCaller(callerId: string): Promise<Caller | null> {
    return this.callers.get(callerId) || null;
  }

  /**
   * Get top callers by reputation
   */
  async getTopCallers(limit: number = 10): Promise<Caller[]> {
    return Array.from(this.callers.values())
      .sort((a, b) => b.reputation_score - a.reputation_score)
      .slice(0, limit);
  }

  /**
   * Update call status
   */
  async updateCallStatus(
    callId: string, 
    status: 'active' | 'rug_pulled' | 'successful' | 'failed'
  ): Promise<void> {
    const call = this.calls.get(callId);
    if (call) {
      call.status = status;
      await this.updateCallerStats(call.caller_id);
    }
  }
}

// Singleton instance
export const callStorage = new CallStorage();
