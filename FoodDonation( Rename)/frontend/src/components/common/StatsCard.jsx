import React from 'react';

const StatsCard = ({ icon, label, value, color, change, subtext }) => {
  const colorMap = {
    green: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    purple: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
    orange: 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    yellow: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
  };

  return (
    <div className="card hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
          <p className="text-3xl font-display font-bold text-gray-900 dark:text-white mt-1">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtext && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtext}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${colorMap[color] || colorMap.green}`}>
          {icon}
        </div>
      </div>
      {change !== undefined && (
        <div className={`mt-3 flex items-center gap-1 text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-500'}`}>
          <span>{change >= 0 ? '↑' : '↓'} {Math.abs(change)}%</span>
          <span className="text-gray-400 font-normal">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
