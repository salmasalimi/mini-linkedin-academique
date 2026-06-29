import React from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const Toast = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
        let Icon = Info;
        let bgColor = 'bg-blue-50';
        let borderColor = 'border-blue-200';
        let textColor = 'text-blue-800';
        let iconColor = 'text-blue-500';

        if (toast.type === 'success') {
          Icon = CheckCircle;
          bgColor = 'bg-green-50';
          borderColor = 'border-green-200';
          textColor = 'text-green-800';
          iconColor = 'text-green-500';
        } else if (toast.type === 'error') {
          Icon = AlertCircle;
          bgColor = 'bg-red-50';
          borderColor = 'border-red-200';
          textColor = 'text-red-800';
          iconColor = 'text-red-500';
        } else if (toast.type === 'warning') {
          Icon = AlertTriangle;
          bgColor = 'bg-yellow-50';
          borderColor = 'border-yellow-200';
          textColor = 'text-yellow-800';
          iconColor = 'text-yellow-500';
        }

        return (
          <div
            key={toast.id}
            className={`flex items-start w-80 p-4 border rounded-lg shadow-lg pointer-events-auto animate-fadeInUp ${bgColor} ${borderColor}`}
          >
            <Icon className={`w-5 h-5 mt-0.5 mr-3 flex-shrink-0 ${iconColor}`} />
            <div className={`flex-1 text-sm font-medium ${textColor}`}>
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className={`ml-3 text-gray-400 hover:text-gray-600 focus:outline-none`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toast;
