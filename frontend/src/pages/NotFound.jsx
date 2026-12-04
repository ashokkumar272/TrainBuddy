import React from 'react';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import { Button } from '../components/ui';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <AppLayout variant="gradient" width="3xl">
      <div className="bg-white rounded-2xl border border-surface-200/80 shadow-elevated p-8 sm:p-12 text-center my-8 animate-fade-in">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-50 text-primary-700 font-mono text-xs font-bold border border-primary-100 mb-4">
          404 · ROUTE NOT FOUND
        </span>
        <h1 className="text-3xl font-extrabold text-surface-900 font-display">
          Looks like this train missed the station
        </h1>
        <p className="text-sm text-surface-500 mt-2 max-w-md mx-auto">
          The page you are looking for does not exist or may have been moved. Let&apos;s get you back on track.
        </p>
        <div className="flex items-center justify-center gap-3 mt-7">
          <Button variant="primary" onClick={() => navigate('/')}>
            Explore Trains
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </div>
      </div>
    </AppLayout>
  );
};

export default NotFound;
