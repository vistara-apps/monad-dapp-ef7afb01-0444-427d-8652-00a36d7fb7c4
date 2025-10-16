'use client';

import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { ChartBarIcon, BellIcon, Cog6ToothIcon } from '@heroicons/react/24/outline';

export function Header() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  return (
    <header className="border-b border-gray-800 bg-surface">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ChartBarIcon className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-white">AlphaCaller</h1>
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <a href="#leaderboard" className="text-gray-300 hover:text-white transition-colors">
              Leaderboard
            </a>
            <a href="#calls" className="text-gray-300 hover:text-white transition-colors">
              Recent Calls
            </a>
            <a href="#analytics" className="text-gray-300 hover:text-white transition-colors">
              Analytics
            </a>
          </nav>

          <div className="flex items-center space-x-4">
            {isConnected && (
              <>
                <button className="p-2 text-gray-400 hover:text-white transition-colors">
                  <BellIcon className="h-6 w-6" />
                </button>
                <button className="p-2 text-gray-400 hover:text-white transition-colors">
                  <Cog6ToothIcon className="h-6 w-6" />
                </button>
              </>
            )}
            
            {!isConnected ? (
              <button
                onClick={() => connect({ connector: connectors[0] })}
                className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-all shadow-md hover:shadow-hover"
              >
                Connect Wallet
              </button>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="bg-gray-800 px-4 py-2 rounded-lg">
                  <p className="text-sm font-mono text-gray-300">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </p>
                </div>
                <button
                  onClick={() => disconnect()}
                  className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
