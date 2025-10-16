export interface Caller {
  caller_id: string;
  platform: 'Telegram' | 'X';
  handle: string;
  reputation_score: number;
  total_calls: number;
  successful_calls: number;
  failed_calls: number;
  rug_pull_calls: number;
  average_price_increase_pct: number;
  average_liquidity_duration: number;
}

export interface MemecoinCall {
  call_id: string;
  caller_id: string;
  token_name: string;
  token_symbol: string;
  contract_address: string;
  call_timestamp: number;
  call_price: number;
  tx_hash_deployment: string;
  tx_hash_liquidity: string;
  initial_liquidity: number;
  chain_id: number;
  verified_on_chain: boolean;
  status: 'active' | 'rug_pulled' | 'successful' | 'failed';
  peak_price: number;
  peak_price_timestamp: number;
  current_price: number;
  price_increase_pct: number;
  liquidity_post_call: number;
  liquidity_duration: number;
}

export type SubscriptionTier = 'free' | 'standard' | 'premium';

export interface User {
  user_id: string;
  wallet_address: string;
  subscription_tier: SubscriptionTier;
  email?: string;
  telegram_handle?: string;
  created_at: number;
}

export interface ScrapedPost {
  id: string;
  platform: 'Telegram' | 'X';
  caller_name: string;
  timestamp: number;
  text: string;
  post_link: string;
  tickers: string[];
  contract_addresses: string[];
  confidence_score: number;
}

export interface CallDetectionSignal {
  has_keywords: boolean;
  tickers: string[];
  contract_addresses: string[];
  score: number;
}
