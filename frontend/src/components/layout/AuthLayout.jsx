import React from 'react';
import { Link } from 'react-router-dom';

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-[100dvh] bg-surface-50 lg:grid lg:grid-cols-12">
      {/* Left showcase panel (desktop) */}
      <div className="hidden lg:flex lg:col-span-5 bg-surface-950 text-white relative overflow-hidden flex-col justify-between p-10 xl:p-14">
        {/* Ambient background */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-600/30 rounded-full blur-3xl" />
          <div className="absolute bottom-10 -right-24 w-96 h-96 bg-accent-500/20 rounded-full blur-3xl" />
        </div>

        {/* Brand */}
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 17l-2.5 3M16 17l2.5 3M7 4h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3zm1.5 9.5h.01M15.5 13.5h.01M7 8h10v3H7V8z" />
              </svg>
            </div>
            <span className="text-2xl font-extrabold tracking-tight font-display">
              Train<span className="text-primary-400">Buddy</span>
            </span>
          </Link>
        </div>

        {/* Middle visual ticket preview */}
        <div className="relative z-10 space-y-6 my-auto">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-primary-200 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-400 animate-pulse" />
              Rail Companion Network
            </span>
            <h1 className="text-3xl xl:text-4xl font-extrabold leading-tight font-display text-white">
              Never ride solo on long train journeys.
            </h1>
            <p className="text-surface-400 text-sm mt-3 leading-relaxed max-w-sm">
              Match with verified co-passengers on the exact same train, route, and coach class — then chat before boarding.
            </p>
          </div>

          {/* Sample Journey Card */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center justify-between text-xs text-surface-400 mb-3">
              <span className="font-mono font-semibold text-primary-300">12952 · MUMBAI RAJDHANI</span>
              <span className="px-2 py-0.5 rounded-full bg-accent-500/15 text-accent-300 font-semibold border border-accent-500/20">
                3A · 4 Buddies
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-bold font-mono text-white">NDLS</p>
                <p className="text-xs text-surface-400">New Delhi · 16:55</p>
              </div>
              <div className="flex-1 flex items-center gap-1.5 px-2">
                <div className="w-2 h-2 rounded-full bg-primary-400" />
                <div className="flex-1 h-px bg-gradient-to-r from-primary-400 via-white/30 to-accent-400" />
                <div className="w-2 h-2 rounded-full bg-accent-400" />
              </div>
              <div className="text-right">
                <p className="text-lg font-bold font-mono text-white">MMCT</p>
                <p className="text-xs text-surface-400">Mumbai · 08:35</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer trust note */}
        <div className="relative z-10 flex items-center gap-6 text-xs text-surface-400 border-t border-white/10 pt-6">
          <div>
            <p className="text-base font-bold text-white font-display">10,000+</p>
            <p>Travelers matched</p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <p className="text-base font-bold text-white font-display">500+</p>
            <p>Indian rail routes</p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <p className="text-base font-bold text-white font-display">Real-time</p>
            <p>Socket messaging</p>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center min-h-[100dvh] px-4 sm:px-8 py-8 sm:py-12 pb-safe">
        <div className="w-full max-w-md animate-fade-in">
          {/* Mobile brand header */}
          <div className="lg:hidden flex justify-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-indigo-600 flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 17l-2.5 3M16 17l2.5 3M7 4h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3zm1.5 9.5h.01M15.5 13.5h.01M7 8h10v3H7V8z" />
                </svg>
              </div>
              <span className="text-2xl font-extrabold text-surface-900 tracking-tight font-display">
                Train<span className="text-primary-600">Buddy</span>
              </span>
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-surface-200/80 shadow-elevated p-5 sm:p-9">
            <div className="mb-7">
              <h2 className="text-2xl font-extrabold text-surface-900 font-display">{title}</h2>
              {subtitle && (
                <p className="text-sm text-surface-500 mt-1.5">{subtitle}</p>
              )}
            </div>
            {children}
          </div>

          <p className="text-center text-xs text-surface-400 mt-6">
            <Link to="/" className="hover:text-surface-600 transition-colors">
              ← Back to train search
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
