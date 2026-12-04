import React from 'react';
import { Navbar } from '../layout';
import { Spinner } from './Loading';
import Button from './Button';

/**
 * Full-page loading state with Navbar.
 */
export const PageLoading = ({ message = 'Loading...' }) => (
  <div className="min-h-screen bg-surface-50">
    <Navbar />
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4">
      <div className="w-12 h-12 rounded-2xl bg-white border border-surface-200/80 shadow-card flex items-center justify-center">
        <Spinner size="md" />
      </div>
      <p className="text-sm text-surface-500 font-medium">{message}</p>
    </div>
  </div>
);

/**
 * Full-page error state with Navbar.
 */
export const PageError = ({
  message = 'Something went wrong',
  onRetry,
  action,
}) => (
  <div className="min-h-screen bg-surface-50">
    <Navbar />
    <div className="flex items-center justify-center min-h-screen px-4">
      <div className="bg-white border border-surface-200/80 shadow-elevated rounded-2xl p-6 max-w-md w-full text-center animate-fade-in">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100 flex items-center justify-center mx-auto mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-base font-bold text-surface-900 font-display mb-1">Unable to load page</h3>
        <p className="text-sm text-surface-500 mb-5">{message}</p>
        {(onRetry || action) && (
          <div className="flex flex-wrap justify-center gap-2.5">
            {onRetry && (
              <Button size="sm" variant="primary" onClick={onRetry}>
                Try again
              </Button>
            )}
            {action}
          </div>
        )}
      </div>
    </div>
  </div>
);
