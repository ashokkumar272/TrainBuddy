import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/layout';
import { Button, EmptyState } from '../components/ui';
import { TrainSearchContainer } from '../components/train-search';
import SearchForm from '../components/train-search/SearchForm';
import { BuddySystemContainer } from '../components/buddy-system';
import { ViewSwitcher } from '../components/common';
import { useTrainContext } from '../context/Context';

const Results = () => {
  const navigate = useNavigate();
  const { showTrainResults, suggestions, trains } = useTrainContext();

  const hasTrainResults = showTrainResults && trains && trains.length > 0;
  const hasBuddyResults = !!suggestions;
  const hasAnyResults = hasTrainResults || hasBuddyResults;
  const bothVisible = hasTrainResults && hasBuddyResults;

  if (!hasAnyResults) {
    return (
      <AppLayout variant="gradient" width="5xl">
        <SearchForm />
        <div className="bg-white rounded-2xl border border-surface-200/80 shadow-card">
          <EmptyState
            title="No search results yet"
            description="Enter your boarding station, destination, and date above to find trains and travel buddies."
            action={
              <Button size="sm" onClick={() => navigate('/')}>
                Back to Explore
              </Button>
            }
          />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout variant="gradient" width={bothVisible ? '7xl' : '5xl'}>
      <SearchForm />
      <ViewSwitcher />

      {bothVisible ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-7">
            <TrainSearchContainer />
          </div>
          <div className="lg:col-span-5 animate-fade-in">
            <BuddySystemContainer />
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto w-full">
          {hasTrainResults && <TrainSearchContainer />}
          {hasBuddyResults && (
            <div className="animate-fade-in">
              <BuddySystemContainer />
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
};

export default Results;
