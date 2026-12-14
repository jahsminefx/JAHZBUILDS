import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  to,
  href,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-lg';

  const variants = {
    primary: 'bg-brand-blue hover:bg-blue-700 text-white shadow-sm focus:ring-brand-blue',
    orange: 'bg-brand-orange hover:bg-orange-600 text-white shadow-sm focus:ring-brand-orange',
    navy: 'bg-ink-900 hover:bg-ink-800 text-white shadow-sm focus:ring-ink-900',
    outline: 'border border-slate-300 hover:border-ink-900 text-ink-900 bg-white shadow-sm hover:bg-slate-50 focus:ring-ink-900',
    ghost: 'text-ink-700 hover:text-ink-900 hover:bg-slate-100 focus:ring-slate-400',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus:ring-rose-500'
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5'
  };

  const combinedClasses = `${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={combinedClasses} {...props}>
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={combinedClasses} target="_blank" rel="noopener noreferrer" {...props}>
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={combinedClasses}
      disabled={disabled || isLoading}
      onClick={onClick}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
