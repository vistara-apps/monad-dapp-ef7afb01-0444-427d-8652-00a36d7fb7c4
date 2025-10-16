'use client';

import { MemecoinCall } from '../types';
import { CheckCircleIcon, XCircleIcon, ClockIcon, ExclamationTriangleIcon } from '@heroicons/react/24/solid';
import { formatDistanceToNow } from 'date-fns';

interface CallFeedCardProps {
  call: MemecoinCall;
}

export function CallFeedCard({ call }: CallFeedCardProps) {
  const getStatusIcon = () => {
    switch (call.status) {
      case 'successful':
        return <CheckCircleIcon className="h-6 w-6 text-green-400" />;
      case 'failed':
        return <XCircleIcon className="h-6 w-6 text-danger" />;
      case 'rug_pulled':
        return <ExclamationTriangleIcon className="h-6 w-6 text-danger" />;
      default:
        return <ClockIcon className="h-6 w-6 text-accent" />;
    }
  };

  const getStatusColor = () => {
    switch (call.status) {
      case 'successful':
        return 'border-green-400';
      case 'failed':
        return 'border-danger';
      case 'rug_pulled':
        return 'border-danger';
      default:
        return 'border-accent';
    }
  };

  const getPriceChangeColor = () => {
    if (call.price_increase_pct > 0) return 'text-green-400';
    if (call.price_increase_pct < 0) return 'text-danger';
    return 'text-gray-400';
  };

  return (
    <div className={`bg-surface rounded-lg shadow-card hover:shadow-hover transition-all border-l-4 ${getStatusColor()} p-6`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {getStatusIcon()}
          <div>
            <h3 className="text-lg font-bold text-white">{call.token_name}</h3>
            <p className="text-sm text-gray-400">{call.token_symbol}</p>
          </div>
        </div>
        {call.verified_on_chain && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-900 text-green-300">
            Verified
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Initial Price</p>
          <p className="text-sm font-medium text-white">${call.call_price.toFixed(8)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Current Price</p>
          <p className="text-sm font-medium text-white">${call.current_price.toFixed(8)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Price Change</p>
          <p className={`text-sm font-bold ${getPriceChangeColor()}`}>
            {call.price_increase_pct > 0 ? '+' : ''}{call.price_increase_pct.toFixed(2)}%
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Liquidity</p>
          <p className="text-sm font-medium text-white">${(call.initial_liquidity / 1000).toFixed(1)}K</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <p className="text-xs text-gray-500">
          {formatDistanceToNow(call.call_timestamp, { addSuffix: true })}
        </p>
        <a
          href={`https://explorer.monad.xyz/tx/${call.tx_hash_deployment}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-primary hover:text-purple-400 transition-colors"
        >
          View on Explorer →
        </a>
      </div>
    </div>
  );
}
