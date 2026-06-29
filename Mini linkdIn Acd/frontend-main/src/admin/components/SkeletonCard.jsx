import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
      <div className="w-12 h-12 rounded-full skeleton mr-4"></div>
      <div className="flex-1">
        <div className="h-4 skeleton rounded w-1/3 mb-2"></div>
        <div className="h-8 skeleton rounded w-1/2 mb-1"></div>
        <div className="h-3 skeleton rounded w-1/4"></div>
      </div>
    </div>
  );
};

export default SkeletonCard;
