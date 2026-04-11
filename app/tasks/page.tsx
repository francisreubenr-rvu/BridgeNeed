'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Filter,
  MapPin,
  Users,
  Zap,
  AlertCircle,
  CheckCircle,
  Clock,
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  location: string;
  status: string;
  priority: string;
  severity_scores: { band: string; final_score: number }[];
  ngo_organizations: { name: string };
  created_at: string;
}

export default function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    band: '',
    search: '',
  });
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchTasks();
  }, [filters, page]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(filters.status && { status: filters.status }),
        ...(filters.band && { band: filters.band }),
      });

      const response = await fetch(`/api/tasks?${params}`);
      if (!response.ok) throw new Error('Failed to fetch tasks');

      const data = await response.json();
      setTasks(data.tasks || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getBandColor = (band: string) => {
    switch (band) {
      case 'critical':
        return 'bg-red-600';
      case 'high':
        return 'bg-orange-600';
      case 'medium':
        return 'bg-yellow-600';
      case 'low':
        return 'bg-green-600';
      default:
        return 'bg-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'posted':
        return <AlertCircle className="text-yellow-400" size={16} />;
      case 'in_progress':
        return <Clock className="text-blue-400" size={16} />;
      case 'completed':
        return <CheckCircle className="text-green-400" size={16} />;
      case 'verified':
        return <CheckCircle className="text-cyan-400" size={16} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-cyan-400">
            Bridge Needs
          </Link>
          <div className="flex gap-4">
            <Link href="/submit" className="text-sm font-medium hover:text-cyan-400">
              Submit Data
            </Link>
            <Link href="/dashboard" className="text-sm font-medium hover:text-cyan-400">
              Dashboard
            </Link>
            <Link href="/auth/login" className="text-sm px-3 py-1 bg-cyan-600 rounded hover:bg-cyan-500">
              Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Guild Board</h1>
          <p className="text-slate-400">
            Explore social impact tasks and join collaborative efforts across regions.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 bg-slate-800/30 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={20} />
            <h2 className="text-lg font-semibold">Filters</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <input
                type="text"
                placeholder="Search tasks..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                className="input-field"
              />
            </div>

            {/* Status Filter */}
            <div>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, status: e.target.value }))
                }
                className="input-field"
              >
                <option value="">All Statuses</option>
                <option value="posted">Posted</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="verified">Verified</option>
              </select>
            </div>

            {/* Severity Band Filter */}
            <div>
              <select
                value={filters.band}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, band: e.target.value }))
                }
                className="input-field"
              >
                <option value="">All Severity Bands</option>
                <option value="critical">🔴 Critical</option>
                <option value="high">🟠 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-8 p-4 bg-red-900/20 border border-red-700 rounded-lg">
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">
              <Zap className="text-cyan-400" size={32} />
            </div>
            <p className="text-slate-400 mt-4">Loading tasks...</p>
          </div>
        )}

        {/* Tasks Grid */}
        {!loading && tasks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {tasks.map((task) => (
              <Link key={task.id} href={`/tasks/${task.id}`}>
                <div className="card h-full hover:border-cyan-400/50 transition cursor-pointer hover:bg-slate-700/30">
                  {/* Severity Band Badge */}
                  <div className="flex justify-between items-start mb-4">
                    <span
                      className={`${getBandColor(
                        task.severity_scores?.[0]?.band || 'low'
                      )} text-white px-3 py-1 rounded-full text-xs font-bold`}
                    >
                      {task.severity_scores?.[0]?.band.toUpperCase() || 'LOW'}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      {getStatusIcon(task.status)}
                      <span>{task.status.replace('_', ' ').toUpperCase()}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                    {task.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                    {task.description}
                  </p>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-sm text-slate-400 mb-3">
                    <MapPin size={16} />
                    <span>{task.location}</span>
                  </div>

                  {/* Owner */}
                  <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
                    <Users size={16} />
                    <span>{task.ngo_organizations?.name || 'Unknown'}</span>
                  </div>

                  {/* Priority Badge */}
                  <div className="pt-4 border-t border-slate-700 flex gap-2">
                    <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">
                      {task.priority}
                    </span>
                    {task.severity_scores?.[0]?.final_score && (
                      <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">
                        Score:{' '}
                        {(task.severity_scores[0].final_score * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && tasks.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="mx-auto text-slate-400 mb-4" size={48} />
            <h3 className="text-xl font-semibold mb-2">No tasks found</h3>
            <p className="text-slate-400">
              Try adjusting your filters or check back later.
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && tasks.length > 0 && (
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-slate-600 rounded hover:border-slate-400 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-slate-400">Page {page}</span>
            <button
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 border border-slate-600 rounded hover:border-slate-400"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
