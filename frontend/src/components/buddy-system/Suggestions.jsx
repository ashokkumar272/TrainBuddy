import React from 'react';
import Suggested from './Suggested';
import { useTrainContext } from '../../context/Context';
import { Badge, EmptyState, Spinner } from '../ui';

const Suggestions = () => {
  const { buddies, loading } = useTrainContext();

  return (
    <div className="w-full animate-fade-in">
      <div className="flex items-center justify-between mb-3.5 px-1">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-bold text-surface-900 font-display">Travel Buddies</h2>
          <Badge variant="accent" size="md">{buddies.length}</Badge>
        </div>
        <span className="text-xs text-surface-400">Same route &amp; date</span>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-surface-200/80 shadow-card flex flex-col items-center justify-center py-14 gap-3">
          <Spinner size="lg" />
          <p className="text-sm text-surface-500 font-medium">Finding fellow travelers…</p>
        </div>
      ) : buddies.length > 0 ? (
        <div className="space-y-3.5">
          {buddies.map((buddy) => (
            <Suggested
              key={buddy._id}
              id={buddy._id}
              name={buddy.name || buddy.username}
              profession={buddy.profession}
              bio={buddy.bio}
              isFriend={buddy.isFriend}
              travelDetails={buddy.travelDetails}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-surface-200/80 shadow-card">
          <EmptyState
            className="py-14"
            icon={
              <svg className="w-7 h-7 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
            title="No travel buddies found yet"
            description="No co-travelers have listed this route and date yet. Search trains and list yourself first!"
          />
        </div>
      )}
    </div>
  );
};

export default Suggestions;
