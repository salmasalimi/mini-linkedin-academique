import React from 'react';

const SkeletonRow = ({ columns = 5 }) => {
  return (
    <tr className="border-b border-gray-100">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="p-4">
          <div className="h-4 skeleton rounded w-full"></div>
        </td>
      ))}
    </tr>
  );
};

export default SkeletonRow;
