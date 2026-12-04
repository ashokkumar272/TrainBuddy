import React from 'react';

const Avatar = ({ name, size = 'md', online, className = '' }) => {
  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
    '2xl': 'w-20 h-20 text-2xl',
  };

  const initials = name
    ? name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // Generate a consistent gradient color based on name
  const colors = [
    'bg-gradient-to-br from-primary-500 to-primary-700 text-white',
    'bg-gradient-to-br from-emerald-500 to-teal-700 text-white',
    'bg-gradient-to-br from-amber-500 to-orange-600 text-white',
    'bg-gradient-to-br from-rose-500 to-pink-700 text-white',
    'bg-gradient-to-br from-violet-500 to-indigo-700 text-white',
    'bg-gradient-to-br from-cyan-500 to-blue-700 text-white',
  ];
  const colorIndex = name ? name.charCodeAt(0) % colors.length : 0;

  return (
    <div className={`relative inline-flex flex-shrink-0 ${className}`}>
      <div
        className={`${sizes[size] || sizes.md} ${colors[colorIndex]} rounded-full flex items-center justify-center font-bold select-none shadow-xs ring-2 ring-white`}
      >
        {initials}
      </div>
      {typeof online === 'boolean' && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ring-2 ring-white
            ${online ? 'bg-emerald-500' : 'bg-surface-400'}
            ${size === 'sm' || size === 'xs' ? 'w-2 h-2' : 'w-2.5 h-2.5'}`}
        />
      )}
    </div>
  );
};

export default Avatar;
