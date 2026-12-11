import React from 'react';
import { Link } from 'react-router-dom';
import { Avatar, Badge, Button } from './ui';

const JourneyPreviewShowcase = () => (
  <div className="relative w-full max-w-lg mx-auto lg:mx-0 lg:ml-auto select-none">
    {/* Decorative glowing backdrop */}
    <div className="absolute -inset-4 bg-gradient-to-tr from-primary-500/15 via-indigo-400/10 to-accent-400/15 rounded-3xl blur-2xl" />

    <div className="relative space-y-4">
      {/* Main live journey card */}
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl border border-surface-200/80 shadow-elevated p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 17l-2.5 3M16 17l2.5 3M7 4h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-surface-900 font-display">Mumbai Rajdhani Express</p>
              <p className="text-xs font-mono text-surface-500">#12952 · Daily Express</p>
            </div>
          </div>
          <Badge variant="accent" dot>
            3 Buddies Listed
          </Badge>
        </div>

        {/* Route timeline */}
        <div className="bg-surface-50 rounded-xl p-4 border border-surface-100">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-surface-900 font-mono">16:55</p>
              <p className="text-xs font-bold text-primary-700 font-mono">NDLS</p>
              <p className="text-[11px] text-surface-500">New Delhi</p>
            </div>

            <div className="flex-1 flex flex-col items-center px-2">
              <span className="text-[10px] font-semibold text-surface-400 mb-1">15h 40m · 1,386 km</span>
              <div className="w-full flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-primary-600" />
                <div className="flex-1 h-0.5 bg-gradient-to-r from-primary-500 via-indigo-400 to-accent-500 rounded-full relative">
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-primary-600 shadow-xs animate-train-glide" />
                </div>
                <div className="w-2 h-2 rounded-full bg-accent-600" />
              </div>
              <span className="text-[10px] font-medium text-accent-700 mt-1">3A · 2A · 1A</span>
            </div>

            <div className="text-right">
              <p className="text-lg font-bold text-surface-900 font-mono">08:35</p>
              <p className="text-xs font-bold text-accent-700 font-mono">MMCT</p>
              <p className="text-[11px] text-surface-500">Mumbai Central</p>
            </div>
          </div>
        </div>
      </div>

      {/* Matched buddies stack */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            name: 'Aarav Mehta',
            role: 'Product Designer',
            coach: '3A · Coach B4',
            online: true,
          },
          {
            name: 'Priya Nair',
            role: 'Software Engineer',
            coach: '3A · Same Route',
            online: true,
          },
        ].map((person) => (
          <div
            key={person.name}
            className="bg-white/95 backdrop-blur-xl rounded-2xl border border-surface-200/80 shadow-card p-3.5 flex items-center gap-3"
          >
            <Avatar name={person.name} size="md" online={person.online} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-surface-900 truncate">{person.name}</p>
              <p className="text-xs text-surface-500 truncate">{person.role}</p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-primary-50 text-primary-700 text-[10px] font-semibold">
                {person.coach}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom stats strip */}
      <div className="bg-surface-900 text-white rounded-2xl p-4 flex items-center justify-between shadow-lg">
        {[
          { value: '10K+', label: 'Buddies matched' },
          { value: '500+', label: 'Rail corridors' },
          { value: '4.8★', label: 'Traveler rating' },
        ].map((stat, idx) => (
          <React.Fragment key={stat.label}>
            {idx > 0 && <div className="h-8 w-px bg-white/10" />}
            <div className="text-center flex-1">
              <p className="text-base sm:text-lg font-extrabold text-white font-display">{stat.value}</p>
              <p className="text-[11px] text-surface-400">{stat.label}</p>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  </div>
);

const Hero = () => {
  return (
    <div className="w-full">
      {/* Main Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pt-10 sm:pb-14 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
          {/* Left: Headline + Search Card */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-50 border border-primary-200/70 text-xs font-semibold text-primary-700">
              <span className="w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
              Smart Indian Rail Companion Finder
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-surface-900 leading-[1.12] tracking-tight font-display">
                Travel together,{' '}
                <span className="bg-gradient-to-r from-primary-600 via-indigo-600 to-accent-600 bg-clip-text text-transparent">
                  ride safer &amp; smarter.
                </span>
              </h1>
              <p className="mt-3 sm:mt-4 text-sm sm:text-lg text-surface-500 leading-relaxed max-w-xl">
                Search live train schedules, list your coach class, and connect with verified fellow passengers heading the same way.
              </p>
            </div>

            {/* Action buttons — ready for future Download App CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link to="/search" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto shadow-glow">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Find Trains &amp; Buddies
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Button>
              </Link>
              <a href="#how-it-works" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white/80">
                  How It Works
                </Button>
              </a>
            </div>
          </div>

          {/* Right: Live Journey Showcase */}
          <div className="lg:col-span-6 animate-slide-up">
            <JourneyPreviewShowcase />
          </div>
        </div>
      </section>

      {/* How It Works & Features Section */}
      <section id="how-it-works" className="border-t border-surface-200/70 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600">
              How TrainBuddy Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-surface-900 mt-2 font-display">
              From ticket search to travel companion in three steps
            </h2>
            <p className="text-sm sm:text-base text-surface-500 mt-2">
              Designed around real Indian Railways routes, coach classes, and instant messaging.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Search trains & availability',
                desc: 'Enter your boarding station, destination, and date to inspect schedules, fares, and live class availability.',
                icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
                color: 'bg-primary-50 text-primary-600 ring-primary-100',
              },
              {
                step: '02',
                title: 'List yourself on your train',
                desc: 'Pick your travel class (1A, 2A, 3A, SL) and list your trip so co-passengers on the same route can discover you.',
                icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
                color: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
              },
              {
                step: '03',
                title: 'Connect & chat in real time',
                desc: 'Review traveler profiles, send buddy requests, and message your companions before boarding the train.',
                icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
                color: 'bg-accent-50 text-accent-600 ring-accent-100',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group bg-white rounded-2xl border border-surface-200/80 p-6 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ring-1 ${item.color}`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                    </svg>
                  </div>
                  <span className="text-xs font-mono font-bold text-surface-300 group-hover:text-primary-400 transition-colors">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="text-base font-bold text-surface-900 font-display mb-2">{item.title}</h3>
                <p className="text-sm text-surface-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-surface-200/70 bg-surface-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-surface-900 font-display">
              Train<span className="text-primary-600">Buddy</span>
            </span>
            <span className="text-xs text-surface-400">· Travel Companion Platform</span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-surface-500">
            <Link to="/search" className="hover:text-surface-900 transition-colors">Search</Link>
            <Link to="/dashboard" className="hover:text-surface-900 transition-colors">Dashboard</Link>
            <Link to="/friends" className="hover:text-surface-900 transition-colors">Friends</Link>
            <Link to="/login" className="hover:text-surface-900 transition-colors">Account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Hero;
