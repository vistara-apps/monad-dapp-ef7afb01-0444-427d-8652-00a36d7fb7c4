'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { Header } from './components/Header';
import { LeaderboardTable } from './components/LeaderboardTable';
import { CallFeedCard } from './components/CallFeedCard';
import { SubscriptionModal } from './components/SubscriptionModal';
import { StatsCard } from './components/StatsCard';
import { Caller, MemecoinCall, SubscriptionTier } from './types';
import { 
  ChartBarIcon, 
  FireIcon, 
  UserGroupIcon, 
  TrophyIcon,
  SparklesIcon 
} from '@heroicons/react/24/outline';

// Mock data for demonstration
const mockCallers: Caller[] = [
  {
    caller_id: '1',
    platform: 'Telegram',
    handle: '@CryptoWhale',
    reputation_score: 95,
    total_calls: 150,
    successful_calls: 127,
    failed_calls: 18,
    rug_pull_calls: 5,
    average_price_increase_pct: 245,
    average_liquidity_duration: 72,
  },
  {
    caller_id: '2',
    platform: 'X',
    handle: '@AlphaHunter',
    reputation_score: 92,
    total_calls: 203,
    successful_calls: 165,
    failed_calls: 32,
    rug_pull_calls: 6,
    average_price_increase_pct: 189,
    average_liquidity_duration: 68,
  },
  {
    caller_id: '3',
    platform: 'Telegram',
    handle: '@MemeKing',
    reputation_score: 88,
    total_calls: 98,
    successful_calls: 76,
    failed_calls: 19,
    rug_pull_calls: 3,
    average_price_increase_pct: 312,
    average_liquidity_duration: 84,
  },
  {
    caller_id: '4',
    platform: 'X',
    handle: '@DeFiGuru',
    reputation_score: 85,
    total_calls: 176,
    successful_calls: 132,
    failed_calls: 38,
    rug_pull_calls: 6,
    average_price_increase_pct: 156,
    average_liquidity_duration: 56,
  },
  {
    caller_id: '5',
    platform: 'Telegram',
    handle: '@TokenScout',
    reputation_score: 82,
    total_calls: 134,
    successful_calls: 98,
    failed_calls: 31,
    rug_pull_calls: 5,
    average_price_increase_pct: 198,
    average_liquidity_duration: 62,
  },
];

const mockCalls: MemecoinCall[] = [
  {
    call_id: '1',
    caller_id: '1',
    token_name: 'PepeMax',
    token_symbol: 'PMAX',
    contract_address: '0x1234567890123456789012345678901234567890',
    call_timestamp: Date.now() - 3600000,
    call_price: 0.00000123,
    tx_hash_deployment: '0xabcdef1234567890',
    tx_hash_liquidity: '0x1234567890abcdef',
    initial_liquidity: 50000,
    chain_id: 10143,
    verified_on_chain: true,
    status: 'successful',
    peak_price: 0.00000456,
    peak_price_timestamp: Date.now() - 1800000,
    current_price: 0.00000389,
    price_increase_pct: 216.26,
    liquidity_post_call: 125000,
    liquidity_duration: 48,
  },
  {
    call_id: '2',
    caller_id: '2',
    token_name: 'DogeKiller',
    token_symbol: 'DGKL',
    contract_address: '0x2345678901234567890123456789012345678901',
    call_timestamp: Date.now() - 7200000,
    call_price: 0.00000089,
    tx_hash_deployment: '0xbcdef1234567890a',
    tx_hash_liquidity: '0x234567890abcdef1',
    initial_liquidity: 75000,
    chain_id: 10143,
    verified_on_chain: true,
    status: 'active',
    peak_price: 0.00000234,
    peak_price_timestamp: Date.now() - 3600000,
    current_price: 0.00000198,
    price_increase_pct: 122.47,
    liquidity_post_call: 98000,
    liquidity_duration: 36,
  },
  {
    call_id: '3',
    caller_id: '3',
    token_name: 'ShibaRocket',
    token_symbol: 'SRKT',
    contract_address: '0x3456789012345678901234567890123456789012',
    call_timestamp: Date.now() - 10800000,
    call_price: 0.00000156,
    tx_hash_deployment: '0xcdef1234567890ab',
    tx_hash_liquidity: '0x34567890abcdef12',
    initial_liquidity: 35000,
    chain_id: 10143,
    verified_on_chain: true,
    status: 'failed',
    peak_price: 0.00000178,
    peak_price_timestamp: Date.now() - 9000000,
    current_price: 0.00000067,
    price_increase_pct: -57.05,
    liquidity_post_call: 12000,
    liquidity_duration: 24,
  },
];

export default function Home() {
  const { isConnected } = useAccount();
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>('free');

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-4xl font-bold text-white mb-2">
                Track Top Memecoin Callers
              </h2>
              <p className="text-lg text-gray-400">
                Objective performance analytics powered by on-chain verification
              </p>
            </div>
            {isConnected && (
              <button
                onClick={() => setShowSubscriptionModal(true)}
                className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-all shadow-md hover:shadow-hover flex items-center space-x-2"
              >
                <SparklesIcon className="h-5 w-5" />
                <span>Upgrade Plan</span>
              </button>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Callers Tracked"
              value="1,247"
              change={12}
              icon={<UserGroupIcon className="h-6 w-6 text-primary" />}
            />
            <StatsCard
              title="Verified Calls (24h)"
              value="342"
              change={8}
              icon={<ChartBarIcon className="h-6 w-6 text-accent" />}
            />
            <StatsCard
              title="Avg Success Rate"
              value="68.4%"
              change={3}
              icon={<TrophyIcon className="h-6 w-6 text-green-400" />}
            />
            <StatsCard
              title="Active Tokens"
              value="2,891"
              change={-2}
              icon={<FireIcon className="h-6 w-6 text-danger" />}
            />
          </div>
        </div>

        {/* Leaderboard Section */}
        <section id="leaderboard" className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">Top Callers</h3>
            <div className="flex items-center space-x-4">
              <select className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>All Time</option>
              </select>
            </div>
          </div>
          <LeaderboardTable callers={mockCallers} />
        </section>

        {/* Recent Calls Section */}
        <section id="calls" className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">Recent Calls</h3>
            <div className="flex items-center space-x-4">
              <button className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                All Status
              </button>
              <button className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                Verified Only
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockCalls.map((call) => (
              <CallFeedCard key={call.call_id} call={call} />
            ))}
          </div>
        </section>

        {/* CTA Section */}
        {!isConnected && (
          <section className="bg-gradient-to-r from-primary to-purple-700 rounded-lg p-8 text-center">
            <h3 className="text-3xl font-bold text-white mb-4">
              Ready to Find Alpha?
            </h3>
            <p className="text-lg text-purple-100 mb-6">
              Connect your wallet to start tracking top memecoin callers and receive real-time alerts
            </p>
            <button className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg">
              Get Started Now
            </button>
          </section>
        )}
      </main>

      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        currentTier={currentTier}
      />
    </div>
  );
}
