/**
 * Utility functions for scraping and analyzing memecoin calls
 */

// Keywords to detect memecoin calls
export const MEMECOIN_KEYWORDS = [
  'call',
  'buy',
  'alpha',
  'next 100x',
  '100x',
  'moon',
  'gem',
  'pump',
  'early',
  'low cap',
  'launching',
  'deployed',
  'rug proof',
  'safu',
  'degen',
  'ape in',
  'ape',
];

/**
 * Extract ticker symbols from text (e.g., $DOGE, $PEPE, $BOME)
 */
export function extractTickers(text: string): string[] {
  const tickerRegex = /\$([A-Z][A-Z0-9]{1,10})\b/g;
  const matches = text.match(tickerRegex);
  
  if (!matches) return [];
  
  // Remove duplicates and return unique tickers
  return [...new Set(matches.map(ticker => ticker.substring(1)))];
}

/**
 * Check if text contains memecoin call keywords
 */
export function containsMemecoinKeywords(text: string): boolean {
  const lowerText = text.toLowerCase();
  return MEMECOIN_KEYWORDS.some(keyword => lowerText.includes(keyword));
}

/**
 * Extract contract addresses from text (Ethereum/EVM format)
 */
export function extractContractAddresses(text: string): string[] {
  const addressRegex = /0x[a-fA-F0-9]{40}/g;
  const matches = text.match(addressRegex);
  
  if (!matches) return [];
  
  // Remove duplicates
  return [...new Set(matches)];
}

/**
 * Analyze text for memecoin signals
 */
export interface MemecoinSignal {
  hasKeywords: boolean;
  tickers: string[];
  contractAddresses: string[];
  score: number; // 0-100 confidence score
}

export function analyzeMemecoinSignals(text: string): MemecoinSignal {
  const hasKeywords = containsMemecoinKeywords(text);
  const tickers = extractTickers(text);
  const contractAddresses = extractContractAddresses(text);
  
  // Calculate confidence score
  let score = 0;
  if (hasKeywords) score += 30;
  if (tickers.length > 0) score += 40;
  if (contractAddresses.length > 0) score += 30;
  
  // Boost score if multiple signals present
  if (hasKeywords && tickers.length > 0) score += 10;
  if (tickers.length > 0 && contractAddresses.length > 0) score += 10;
  
  return {
    hasKeywords,
    tickers,
    contractAddresses,
    score: Math.min(score, 100),
  };
}

/**
 * Extract call data from a post
 */
export interface ExtractedCallData {
  timestamp: number;
  callerName: string;
  platform: 'Telegram' | 'X';
  postLink: string;
  text: string;
  tickers: string[];
  contractAddresses: string[];
  signals: MemecoinSignal;
}

/**
 * Clean and normalize text for analysis
 */
export function normalizeText(text: string): string {
  return text
    .replace(/\s+/g, ' ') // normalize whitespace
    .replace(/[\n\r]+/g, ' ') // remove line breaks
    .trim();
}

/**
 * Generate unique call ID
 */
export function generateCallId(platform: string, postId: string): string {
  return `${platform}_${postId}_${Date.now()}`;
}
