import React from 'react';

const LoadingSpinner = ({ fullScreen, size = 'md', text }) => {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-3',
  };

  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <div className={`${sizes[size]} rounded-full border-primary-200 border-t-primary-600 animate-spin`} />
      {text && <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="text-3xl">🍽️</div>
          {spinner}
          <p className="text-primary-600 font-semibold">Loading FoodBridge...</p>
        </div>
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
