import React from 'react';
import Navbar from './Navbar';

const widths = {
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-none',
};

const GradientBlurs = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    <div className="absolute inset-0 bg-grid-pattern opacity-60" />
    <div className="absolute -top-24 -left-32 w-[520px] h-[520px] bg-primary-200/25 rounded-full blur-3xl" />
    <div className="absolute top-1/3 -right-32 w-[460px] h-[460px] bg-indigo-200/20 rounded-full blur-3xl" />
    <div className="absolute -bottom-24 left-1/3 w-[420px] h-[420px] bg-accent-200/20 rounded-full blur-3xl" />
  </div>
);

const AppLayout = ({
  children,
  width = '5xl',
  variant = 'default',
  fill = false,
  noPadding = false,
  contentClassName = '',
}) => {
  const background =
    variant === 'gradient'
      ? 'bg-gradient-to-b from-surface-50 via-white to-surface-50'
      : 'bg-surface-50';

  if (fill) {
    return (
      <div className={`h-[100dvh] overflow-hidden relative flex flex-col ${background}`}>
        {variant === 'gradient' && <GradientBlurs />}
        <Navbar />
        <div className={`flex-1 mt-16 overflow-hidden relative z-10 ${contentClassName}`}>
          {children}
        </div>
      </div>
    );
  }

  if (noPadding) {
    return (
      <div className={`min-h-screen relative ${background}`}>
        {variant === 'gradient' && <GradientBlurs />}
        <Navbar />
        <main className={`pt-16 relative z-10 ${contentClassName}`}>
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative ${background}`}>
      {variant === 'gradient' && <GradientBlurs />}
      <Navbar />
      <div
        className={`relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14 animate-fade-in ${widths[width] || widths['5xl']} ${contentClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

export default AppLayout;
