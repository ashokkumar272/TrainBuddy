import React from 'react';
import TrainCard from './TrainCard';
import { useTrainContext } from '../../context/Context';
import { Badge, EmptyState } from '../ui';

const TrainList = () => {
  const { trains, showTrainResults } = useTrainContext();

  if (!showTrainResults) return null;

  return (
    <div className="w-full animate-fade-in">
      <div className="flex items-center justify-between mb-3.5 px-1">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-bold text-surface-900 font-display">Available Trains</h2>
          <Badge variant="primary" size="md">{trains.length}</Badge>
        </div>
        <span className="text-xs text-surface-400">Sorted by station match</span>
      </div>

      {trains.length > 0 ? (
        <ul className="space-y-3.5">
          {trains.map((train) => (
            <TrainCard key={train.train_number || train.trainNumber} train={train} />
          ))}
        </ul>
      ) : (
        <div className="bg-white rounded-2xl border border-surface-200/80 shadow-card">
          <EmptyState
            className="py-14"
            icon={
              <svg className="w-7 h-7 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            }
            title="No trains found"
            description="Try different stations or a different travel date"
          />
        </div>
      )}
    </div>
  );
};

export default TrainList;
