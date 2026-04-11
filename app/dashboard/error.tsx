'use client'; 

import { useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service like Sentry (future implementation)
    console.error('Dashboard Error Caught:', error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 text-center">
      <div className="bg-red-50 p-6 rounded-3xl border border-red-100 max-w-lg">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-red-900 mb-2">Something went wrong</h2>
        <p className="text-red-700 mb-6 font-mono text-sm break-all">{error.message || 'An unexpected runtime error occurred.'}</p>
        <button
          onClick={() => reset()}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full transition-colors w-full shadow-sm"
        >
          Try recovering state
        </button>
      </div>
    </div>
  );
}
