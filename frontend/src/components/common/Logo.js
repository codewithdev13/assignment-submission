import React from 'react';
import { FiBook } from 'react-icons/fi';

const Logo = ({ size = 'md', showText = true }) => {
  const sizes = {
    sm: {
      container: 'h-8 w-8',
      icon: 'h-4 w-4',
      text: 'text-sm'
    },
    md: {
      container: 'h-12 w-12',
      icon: 'h-6 w-6',
      text: 'text-xl'
    },
    lg: {
      container: 'h-16 w-16',
      icon: 'h-8 w-8',
      text: 'text-2xl'
    },
    xl: {
      container: 'h-20 w-20',
      icon: 'h-10 w-10',
      text: 'text-3xl'
    }
  };

  const currentSize = sizes[size];

  return (
    <div className="flex items-center space-x-3">
      {/* Logo Icon with Gradient Background */}
      <div className={`${currentSize.container} relative overflow-hidden rounded-xl shadow-lg transform hover:scale-105 transition-transform duration-300`}>
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-600 to-indigo-700"></div>
        
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/30 to-transparent"></div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-white/20 rounded-full"></div>
          <div className="absolute -bottom-1 -left-1 w-6 h-6 bg-white/10 rounded-full"></div>
        </div>
        
        {/* Icon */}
        <div className="relative z-10 flex items-center justify-center h-full">
          <FiBook className={`${currentSize.icon} text-white drop-shadow-sm`} />
        </div>
        
        {/* Shine Effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
      </div>
      
      {/* Text Logo */}
      {showText && (
        <div className="flex flex-col">
          <span className={`${currentSize.text} font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent leading-tight`}>
            AssignmentHub
          </span>
          {size === 'lg' || size === 'xl' ? (
            <span className="text-xs text-gray-500 font-medium tracking-wide">
              Education Platform
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default Logo;