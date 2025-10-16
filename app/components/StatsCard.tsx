'use client';

import { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: ReactNode;
}

export function StatsCard({ title, value, change, icon }: StatsCardProps) {
  return (
    <div className="bg-surface rounded-lg shadow-card p-6 hover:shadow-hover transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-gray-900 rounded-lg">
          {icon}
        </div>
        {change !== undefined && (
          <span className={`text-sm font-semibold ${change >= 0 ? 'text-green-400' : 'text-danger'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <h3 className="text-sm text-gray-400 mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
}
