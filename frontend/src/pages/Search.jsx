import React from 'react';
import { AppLayout } from '../components/layout';
import { TrainSearchContainer } from '../components/train-search';
import SearchForm from '../components/train-search/SearchForm';
import { BuddySystemContainer } from '../components/buddy-system';
import { ViewSwitcher } from '../components/common';
import { useTrainContext } from '../context/Context';

const Search = () => {
  const { showTrainResults, suggestions, trains } = useTrainContext();

  const hasTrainResults = showTrainResults && trains && trains.length > 0;
  const hasBuddyResults = !!suggestions;
  const hasAnyResults = hasTrainResults || hasBuddyResults;
  const bothVisible = hasTrainResults && hasBuddyResults;

  if (!hasAnyResults) {
    return (
      <AppLayout variant="gradient" width="5xl">
        <div className="max-w-xl mx-auto py-4 sm:py-10 animate-fade-in">
          <div className="text-center mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-surface-900 tracking-tight font-display">
              Search Trains &amp; Buddies
            </h1>
            <p className="mt-1.5 text-sm text-surface-500">
              Enter your boarding station, destination, and journey date.
            </p>
          </div>
          <SearchForm inline />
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

export default Search;
