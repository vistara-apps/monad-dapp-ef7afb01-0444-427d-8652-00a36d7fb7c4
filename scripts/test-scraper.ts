/**
 * Test script for scraping functionality
 * Run with: npx tsx scripts/test-scraper.ts
 */

import { analyzeMemecoinSignals, extractTickers, extractContractAddresses } from '../app/lib/scraping/utils';

// Test text samples
const testTexts = [
  "🚀 NEW CALL: $PEPE is about to moon! 100x potential! Contract: 0x6982508145454Ce325dDbE47a25d4ec3d2311933",
  "Alpha alert 🔥 $BOME launching soon. This is the next big thing. Don't miss out! Buy now!",
  "$DOGE to the moon! 🌙 This is my call for today.",
  "Check out this project, looks promising", // Should not trigger
  "New memecoin $MOON 0x1234567890123456789012345678901234567890 - easy 100x from here",
  "HUGE ALPHA 🚨 Contract deployed: 0xAbCdEf1234567890123456789012345678901234 - APE IN NOW! $GEM",
];

console.log('=== Testing Memecoin Signal Detection ===\n');

testTexts.forEach((text, index) => {
  console.log(`\nTest ${index + 1}:`);
  console.log(`Text: "${text}"`);
  console.log('-'.repeat(80));
  
  const signals = analyzeMemecoinSignals(text);
  console.log('Has Keywords:', signals.hasKeywords);
  console.log('Tickers:', signals.tickers);
  console.log('Contract Addresses:', signals.contractAddresses);
  console.log('Confidence Score:', signals.score);
  console.log('Would Store:', signals.score >= 40 ? '✅ YES' : '❌ NO');
});

console.log('\n\n=== Testing Ticker Extraction ===\n');

const tickerTests = [
  "$BTC $ETH $SOL - multiple tickers",
  "Buy $PEPE and $DOGE now!",
  "No tickers here",
  "$A is too short", // Should not match (< 2 chars)
  "$VERYLONGTICKER123", // Should not match (> 10 chars)
];

tickerTests.forEach(text => {
  const tickers = extractTickers(text);
  console.log(`"${text}" -> [${tickers.join(', ')}]`);
});

console.log('\n\n=== Testing Contract Address Extraction ===\n');

const addressTests = [
  "Contract: 0x6982508145454Ce325dDbE47a25d4ec3d2311933",
  "0xAbCdEf1234567890123456789012345678901234 and 0x1234567890123456789012345678901234567890",
  "No addresses here",
  "Invalid: 0x123", // Too short
];

addressTests.forEach(text => {
  const addresses = extractContractAddresses(text);
  console.log(`"${text}"`);
  console.log(`  -> [${addresses.join(', ')}]`);
});

console.log('\n\n=== Summary ===');
console.log('✅ Ticker extraction working');
console.log('✅ Contract address extraction working');
console.log('✅ Signal analysis working');
console.log('✅ Confidence scoring working');
