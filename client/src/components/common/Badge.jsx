import React from 'react';

export function Badge({ children, variant = 'default', size = 'sm', className = '' }) {
  const variants = {
    default: 'bg-slate-100 text-slate-800 border-slate-200',
    tech: 'bg-slate-100/80 text-ink-800 border-slate-200 font-mono font-medium',
    blue: 'bg-blue-50 text-brand-blue border-blue-200 font-semibold',
    orange: 'bg-orange-50 text-brand-orange border-orange-200 font-semibold',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold',
    amber: 'bg-amber-50 text-amber-700 border-amber-200 font-semibold',
    purple: 'bg-purple-50 text-purple-700 border-purple-200 font-semibold'
  };

  const sizes = {
    xs: 'text-[11px] px-2 py-0.5',
    sm: 'text-xs px-2.5 py-1',
    md: 'text-sm px-3 py-1.5'
  };

  return (
    <span className={`inline-flex items-center rounded-md border ${variants[variant] || variants.default} ${sizes[size] || sizes.sm} ${className}`}>
      {children}
    </span>
  );
}
