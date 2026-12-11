import React from 'react';
import { useTrainContext } from '../../context/Context';

const ViewSwitcher = () => {
  const { showTrainResults, trains, suggestions, buddies, activeView, toggleView } = useTrainContext();

  const hasTrains = showTrainResults && trains && trains.length > 0;
  const hasBuddies = !!suggestions;

  if (!hasTrains || !hasBuddies) {
    return null;
  }

  return (
    <div className="lg:hidden sticky top-[4.5rem] z-30 flex justify-center mb-5 w-full">
      <div className="bg-surface-100/95 backdrop-blur-md border border-surface-200/80 rounded-xl p-1 inline-flex w-full max-w-sm shadow-sm">
        <button
          type="button"
          onClick={() => toggleView('trains')}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
            activeView === 'trains'
              ? 'bg-white text-primary-700 shadow-sm ring-1 ring-black/5'
              : 'text-surface-500 hover:text-surface-800'
          }`}
        >
          Trains
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
            activeView === 'trains' ? 'bg-primary-50 text-primary-700' : 'bg-surface-200 text-surface-600'
          }`}>
            {trains.length}
          </span>
        </button>
        <button
          type="button"
          onClick={() => toggleView('buddies')}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
            activeView === 'buddies'
              ? 'bg-white text-accent-700 shadow-sm ring-1 ring-black/5'
              : 'text-surface-500 hover:text-surface-800'
          }`}
        >
          Buddies
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
            activeView === 'buddies' ? 'bg-accent-50 text-accent-700' : 'bg-surface-200 text-surface-600'
          }`}>
            {buddies.length}
          </span>
        </button>
      </div>
    </div>
  );
};

export default ViewSwitcher;
