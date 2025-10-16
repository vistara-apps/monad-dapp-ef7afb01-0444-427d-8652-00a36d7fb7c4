'use client';

import { Caller } from '../types';
import { TrophyIcon, CheckBadgeIcon } from '@heroicons/react/24/solid';

interface LeaderboardTableProps {
  callers: Caller[];
}

export function LeaderboardTable({ callers }: LeaderboardTableProps) {
  const getRankColor = (index: number) => {
    if (index === 0) return 'text-accent';
    if (index === 1) return 'text-gray-300';
    if (index === 2) return 'text-orange-400';
    return 'text-gray-500';
  };

  const getAccuracyColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-accent';
    if (score >= 40) return 'text-orange-400';
    return 'text-danger';
  };

  return (
    <div className="bg-surface rounded-lg shadow-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-900 border-b border-gray-800">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Rank</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Caller</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Platform</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Accuracy</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Total Calls</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Avg Gain</th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Rug Pulls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {callers.map((caller, index) => {
              const accuracy = ((caller.successful_calls / caller.total_calls) * 100).toFixed(1);
              return (
                <tr key={caller.caller_id} className="hover:bg-gray-900 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      {index < 3 && <TrophyIcon className={`h-5 w-5 ${getRankColor(index)}`} />}
                      <span className={`font-bold ${getRankColor(index)}`}>#{index + 1}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-white">{caller.handle}</span>
                      {caller.reputation_score > 90 && (
                        <CheckBadgeIcon className="h-5 w-5 text-primary" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-800 text-gray-300">
                      {caller.platform}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`font-bold ${getAccuracyColor(Number(accuracy))}`}>
                      {accuracy}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-gray-300">{caller.total_calls}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="text-green-400 font-medium">
                      +{caller.average_price_increase_pct.toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={caller.rug_pull_calls > 0 ? 'text-danger' : 'text-gray-500'}>
                      {caller.rug_pull_calls}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
