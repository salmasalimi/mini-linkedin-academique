import React from 'react';

const Badge = ({ type = 'info', label }) => {
  let colorClasses = 'bg-gray-100 text-gray-800 border-gray-200';

  switch (type) {
    case 'success':
      colorClasses = 'bg-green-100 text-green-800 border-green-200';
      break;
    case 'danger':
      colorClasses = 'bg-red-100 text-red-800 border-red-200';
      break;
    case 'warning':
      colorClasses = 'bg-yellow-100 text-yellow-800 border-yellow-200';
      break;
    case 'info':
      colorClasses = 'bg-blue-100 text-blue-800 border-blue-200';
      break;
    case 'primary':
      colorClasses = 'bg-indigo-100 text-indigo-800 border-indigo-200';
      break;
    case 'purple':
      colorClasses = 'bg-purple-100 text-purple-800 border-purple-200';
      break;
    case 'orange':
      colorClasses = 'bg-orange-100 text-orange-800 border-orange-200';
      break;
    default:
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClasses}`}>
      {label}
    </span>
  );
};

export default Badge;
