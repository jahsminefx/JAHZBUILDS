import React from 'react';

export function Container({ children, className = '', size = 'default' }) {
  const maxWidths = {
    narrow: 'max-w-4xl',
    default: 'max-w-7xl',
    wide: 'max-w-[90rem]'
  };

  return (
    <div className={`mx-auto px-4 sm:px-6 lg:px-8 w-full ${maxWidths[size] || maxWidths.default} ${className}`}>
      {children}
    </div>
  );
}
