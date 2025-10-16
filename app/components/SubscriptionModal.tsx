'use client';

import { useState } from 'react';
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import { SubscriptionTier } from '../types';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier: SubscriptionTier;
}

export function SubscriptionModal({ isOpen, onClose, currentTier }: SubscriptionModalProps) {
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(currentTier);

  if (!isOpen) return null;

  const tiers = [
    {
      name: 'Free',
      tier: 'free' as SubscriptionTier,
      price: '$0',
      features: [
        'View public leaderboards',
        'Basic caller statistics',
        'Recent call feed (24h)',
        'Community access',
      ],
    },
    {
      name: 'Standard',
      tier: 'standard' as SubscriptionTier,
      price: '$29/mo',
      features: [
        'Everything in Free',
        'Real-time call alerts',
        'Custom feed filters',
        'Extended call history (30d)',
        'Email notifications',
        'Advanced analytics',
      ],
      popular: true,
    },
    {
      name: 'Premium',
      tier: 'premium' as SubscriptionTier,
      price: '$99/mo',
      features: [
        'Everything in Standard',
        'Exclusive alpha insights',
        'Priority support',
        'API access',
        'Unlimited call history',
        'Telegram bot integration',
        'Early feature access',
      ],
    },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-surface border-b border-gray-800 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Choose Your Plan</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid md:grid-cols-3 gap-6">
            {tiers.map((tier) => (
              <div
                key={tier.tier}
                className={`relative bg-gray-900 rounded-lg p-6 border-2 transition-all ${
                  selectedTier === tier.tier
                    ? 'border-primary shadow-hover'
                    : 'border-gray-800 hover:border-gray-700'
                } ${tier.popular ? 'ring-2 ring-primary ring-opacity-50' : ''}`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-primary text-white px-4 py-1 rounded-full text-xs font-bold">
                      POPULAR
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">{tier.name}</h3>
                  <div className="text-3xl font-bold text-primary mb-1">{tier.price}</div>
                  {tier.tier !== 'free' && (
                    <p className="text-sm text-gray-400">Billed monthly</p>
                  )}
                </div>

                <ul className="space-y-3 mb-6">
                  {tier.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <CheckIcon className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setSelectedTier(tier.tier)}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    selectedTier === tier.tier
                      ? 'bg-primary text-white hover:bg-purple-700'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {currentTier === tier.tier ? 'Current Plan' : 'Select Plan'}
                </button>
              </div>
            ))}
          </div>

          {selectedTier !== currentTier && (
            <div className="mt-8 flex justify-end space-x-4">
              <button
                onClick={onClose}
                className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-purple-700 transition-all shadow-md hover:shadow-hover"
              >
                Upgrade to {tiers.find(t => t.tier === selectedTier)?.name}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
