import React from 'react';

const variants = {
  primary: 'bg-primary-50 text-primary-700 ring-1 ring-inset ring-primary-600/15',
  accent:  'bg-accent-50 text-accent-700 ring-1 ring-inset ring-accent-600/20',
  danger:  'bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/15',
  warning: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  neutral: 'bg-surface-100 text-surface-600 ring-1 ring-inset ring-surface-500/10',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
};

const sizes = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
};

const Badge = ({
  children,
  variant = 'neutral',
  size = 'md',
  dot = false,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold
        ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
      )}
      {children}
    </span>
  );
};

export default Badge;
