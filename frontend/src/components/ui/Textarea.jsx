import React, { forwardRef } from 'react';

const sizeClasses = {
  sm: 'px-3 py-2 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-5 py-3.5 text-base rounded-xl',
};

const Textarea = forwardRef(({
  label,
  error,
  hint,
  size = 'md',
  tone = 'default',
  className = '',
  containerClassName = '',
  ...props
}, ref) => {
  const dark = tone === 'dark';

  return (
    <div className={containerClassName}>
      {label && (
        <label
          className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${dark ? 'text-surface-300' : 'text-surface-600'}`}
          htmlFor={props.id}
        >
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={`w-full border transition-all duration-200 resize-y
          focus:outline-none focus:ring-4
          disabled:cursor-not-allowed
          ${dark
            ? 'bg-white/5 border-white/10 text-white placeholder-surface-400 focus:border-primary-400 focus:ring-primary-500/20 disabled:opacity-50'
            : `bg-white placeholder-surface-400 text-surface-900 shadow-xs focus:ring-primary-500/10 focus:border-primary-500 disabled:bg-surface-100 ${error ? 'border-red-400 focus:ring-red-500/10 focus:border-red-500' : 'border-surface-200 hover:border-surface-300'}`
          }
          ${dark && error ? 'border-red-400/70 focus:ring-red-500/20 focus:border-red-400' : ''}
          ${sizeClasses[size]}
          ${className}`}
        {...props}
      />
      {error && (
        <p className={`mt-1.5 text-xs font-medium ${dark ? 'text-red-300' : 'text-red-600'}`}>{error}</p>
      )}
      {hint && !error && (
        <p className={`mt-1.5 text-xs ${dark ? 'text-white/40' : 'text-surface-500'}`}>{hint}</p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';
export default Textarea;
