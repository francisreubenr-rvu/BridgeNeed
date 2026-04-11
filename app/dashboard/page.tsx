'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, TrendingUp, Users, CheckCircle, AlertCircle, Zap } from 'lucide-react';

export default function PublicDashboard() {
  const [stats, setStats] = useState({
    totalTasks: 0,
    verifiedTasks: 0,
    inProgress: 0,
    totalNGOs: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard stats
    const mockStats = {
      totalTasks: 124,
      verifiedTasks: 42,
      inProgress: 31,
      totalNGOs: 18,
    };
    setStats(mockStats);
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-cyan-400">
            Bridge Needs
          </Link>
          <div className="flex gap-4">
            <Link href="/tasks" className="text-sm font-medium hover:text-cyan-400">
              Tasks
            </Link>
            <Link href="/submit" className="text-sm font-medium hover:text-cyan-400">
              Submit Data
            </Link>
            <Link href="/auth/login" className="text-sm px-3 py-1 bg-cyan-600 rounded hover:bg-cyan-500">
              Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-4">
            Social Impact Transparency
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Real-time visibility into verified social work across India. Track progress,
            verify outcomes, and celebrate impact together.
          </p>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {loading ? (
          <div className="text-center">
            <Zap className="mx-auto animate-spin text-cyan-400 mb-4" size={32} />
            <p className="text-slate-400">Loading stats...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <MetricCard
              icon={<AlertCircle className="text-red-400" size={32} />}
              title="Active Tasks"
              value={stats.totalTasks}
              subtitle="Across verified NGOs"
            />
            <MetricCard
              icon={<CheckCircle className="text-green-400" size={32} />}
              title="Verified Impact"
              value={stats.verifiedTasks}
              subtitle="Completed & audited"
            />
            <MetricCard
              icon={<TrendingUp className="text-blue-400" size={32} />}
              title="In Progress"
              value={stats.inProgress}
              subtitle="Current initiatives"
            />
            <MetricCard
              icon={<Users className="text-cyan-400" size={32} />}
              title="Partner NGOs"
              value={stats.totalNGOs}
              subtitle="Verified organizations"
            />
          </div>
        )}
      </section>

      {/* Impact Map Placeholder */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold mb-6">Geographic Distribution</h2>
        <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-12 text-center">
          <MapPin className="mx-auto text-slate-500 mb-4" size={48} />
          <p className="text-slate-400 mb-4">
            Interactive map coming soon. Track verified social impact across all regions.
          </p>
          <p className="text-sm text-slate-500">
            Currently displaying {stats.totalTasks} verified initiatives across India
          </p>
        </div>
      </section>

      {/* Severity Distribution */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold mb-6">Need Distribution by Severity</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SeverityBand
            band="CRITICAL"
            color="bg-red-600"
            percentage="32%"
            count={40}
          />
          <SeverityBand
            band="HIGH"
            color="bg-orange-600"
            percentage="28%"
            count={35}
          />
          <SeverityBand
            band="MEDIUM"
            color="bg-yellow-600"
            percentage="25%"
            count={31}
          />
          <SeverityBand
            band="LOW"
            color="bg-green-600"
            percentage="15%"
            count={18}
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border border-cyan-600/30 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Join the Movement</h3>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
            NGOs: Submit socioeconomic data and take on verified tasks. Government partners: Coordinate
            initiatives and track accountability. Together, we build transparent social impact.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/auth/signup" className="btn-primary">
              Register as NGO
            </Link>
            <Link href="/tasks" className="btn-secondary">
              Explore Tasks
            </Link>
          </div>
        </div>
      </section>

      {/* Audit Trail Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold mb-6">Full Accountability</h2>
        <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6">
          <p className="text-slate-300 mb-4">
            Every submission, approval, and task completion is logged in an immutable audit trail.
            All data handling complies with the DPDP Act and Right to Information principles.
          </p>
          <button className="text-cyan-400 hover:text-cyan-300 font-semibold">
            View Sample Audit Trail →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="font-semibold mb-4">About Bridge Needs</h4>
              <p className="text-slate-400 text-sm">
                A platform for transparent, coordinated social impact across NGOs and government.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="text-slate-400 text-sm space-y-1">
                <li>
                  <Link href="/tasks" className="hover:text-cyan-400">
                    View Tasks
                  </Link>
                </li>
                <li>
                  <Link href="/auth/signup" className="hover:text-cyan-400">
                    Register
                  </Link>
                </li>
                <li>
                  <a href="#" className="hover:text-cyan-400">
                    Privacy & DPDP
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <p className="text-slate-400 text-sm">
                info@bridgeneeds.dev
              </p>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-slate-500 text-sm">
            <p>© 2024 Bridge Needs | Built for GDG Solutions Challenge</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function MetricCard({ icon, title, value, subtitle }: any) {
  return (
    <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-6 hover:border-cyan-400/50 transition">
      <div className="mb-4">{icon}</div>
      <h3 className="text-3xl font-bold mb-1">{value.toLocaleString()}</h3>
      <p className="text-lg font-semibold text-slate-300 mb-1">{title}</p>
      <p className="text-sm text-slate-400">{subtitle}</p>
    </div>
  );
}

function SeverityBand({ band, color, percentage, count }: any) {
  return (
    <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4 text-center">
      <div className={`${color} text-white px-3 py-1 rounded-full text-sm font-bold mb-2 inline-block`}>
        {band}
      </div>
      <p className="text-2xl font-bold">{percentage}</p>
      <p className="text-sm text-slate-400">{count} locations</p>
    </div>
  );
}
