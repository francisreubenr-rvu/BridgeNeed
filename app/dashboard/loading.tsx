import { Loader2 } from 'lucide-react';

export default function DashboardLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center w-full">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-500 mb-4" />
        <h2 className="text-xl font-bold text-gray-700 animate-pulse">Loading Civic Interface...</h2>
        <p className="text-gray-500 mt-2">Retrieving securely isolated data contexts from the blockchain.</p>
    </div>
  );
}
