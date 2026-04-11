import Link from 'next/link';
import { ArrowRight, MapPin, Users, TrendingUp, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            Bridge Needs
          </div>
          <div className="flex gap-4">
            <Link href="/auth/signup" className="px-4 py-2 text-sm font-medium hover:text-cyan-400 transition">
              Sign Up
            </Link>
            <Link href="/auth/login" className="px-4 py-2 text-sm font-medium bg-cyan-600 hover:bg-cyan-500 rounded transition">
              Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
          Coordinate Social Impact
          <span className="block bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            With Complete Transparency
          </span>
        </h1>
        <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
          Bridge Needs connects NGOs, government, and community partners to solve social problems collaboratively. 
          Real data. Real accountability. Real impact.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/tasks"
            className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-semibold flex items-center gap-2 transition"
          >
            Explore Tasks <ArrowRight size={18} />
          </Link>
          <Link
            href="/auth/signup"
            className="px-8 py-3 border border-slate-600 hover:border-slate-400 rounded-lg font-semibold transition"
          >
            Join as NGO
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold mb-12 text-center">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-8">
          <Feature
            icon={<MapPin className="text-cyan-400" size={32} />}
            title="Data Intake"
            description="NGOs submit socioeconomic data via forms, APIs, or CSV. Instant severity assessment."
          />
          <Feature
            icon={<TrendingUp className="text-cyan-400" size={32} />}
            title="Smart Categorization"
            description="ML-based severity scoring paired with NGO validation. Real-time priority updates."
          />
          <Feature
            icon={<Users className="text-cyan-400" size={32} />}
            title="Guild Coordination"
            description="NGOs claim tasks, collaborate, and compete for recognition. Transparency all the way."
          />
          <Feature
            icon={<Shield className="text-cyan-400" size={32} />}
            title="Verified Outcomes"
            description="Third-party auditors verify completion. Full audit trail. DPDP Act compliant."
          />
        </div>
      </section>

      {/* Public Dashboard Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Public Transparency Dashboard</h3>
          <p className="text-slate-300 mb-6">
            See all verified tasks, impact metrics, and organization performance in real-time.
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded transition"
          >
            View Dashboard
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center text-slate-400">
        <p>Bridge Needs © 2024 | Designed for GDG Solutions Challenge</p>
      </footer>
    </div>
  );
}

function Feature({ icon, title, description }: any) {
  return (
    <div className="p-6 bg-slate-800/30 border border-slate-700 rounded-lg hover:border-cyan-400/50 transition">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-slate-400 text-sm">{description}</p>
    </div>
  );
}
