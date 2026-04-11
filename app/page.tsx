import Link from 'next/link';
import { ArrowUpRight, Activity, Database, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      
      {/* Swiss Navigation */}
      <nav className="absolute top-0 w-full z-50 py-8 px-6 md:px-12 lg:px-24 flex justify-between items-center bg-transparent">
        <div className="text-xl font-semibold tracking-tight text-foreground flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-lg">B</div>
          bridge_needs.
        </div>
        <div className="flex gap-2 isolate">
          <Link href="/auth/login" className="btn-swiss-ghost">
            Login
          </Link>
          <Link href="/auth/signup" className="btn-swiss-primary">
            Join Platform
          </Link>
        </div>
      </nav>

      {/* Hero Composition */}
      <section className="pt-40 md:pt-56 pb-20 swiss-container relative">
        <div className="max-w-4xl relative z-10">
          <div className="swiss-label mb-8 animate-reveal-up opacity-0">Civic Coordination System</div>
          <h1 className="swiss-h1 mb-8 animate-reveal-up delay-100 opacity-0 text-foreground">
            Radical transparency for <br className="hidden md:block"/> 
            civic infrastructure.<span className="text-muted">.</span>
          </h1>
          <p className="text-xl text-muted font-light mb-12 max-w-2xl leading-relaxed animate-reveal-up delay-200 opacity-0">
            A strictly audited, multi-tenant ecosystem synchronizing NGOs, state supervisors, and citizens under a unified, tamper-proof protocol.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 animate-reveal-up delay-300 opacity-0">
            <Link href="/dashboard" className="btn-swiss-primary group">
              <span>Enter Observatory</span>
              <ArrowUpRight size={18} className="ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </Link>
            <Link href="/auth/signup" className="btn-swiss-secondary">
              Deploy Organzation
            </Link>
          </div>
        </div>

        {/* Abstract Architectural Element */}
        <div className="absolute right-0 top-32 w-[600px] h-[600px] rounded-full border border-border bg-gradient-to-tr from-surface to-accent/20 blur-3xl opacity-50 -z-10 animate-fade-in delay-300 pointer-events-none" />
      </section>

      {/* Asymmetric Features Grid */}
      <section className="swiss-container py-24 border-t border-border mt-12 bg-white relative">
        
        <div className="mb-20">
          <div className="swiss-label mb-4">Architecture</div>
          <h2 className="swiss-h2 max-w-2xl text-foreground mt-2">
            Engineered to eliminate opacity in civic resource allocation.
          </h2>
        </div>

        <div className="swiss-grid">
          {/* Feature 1 (Spans 8) */}
          <div className="col-span-4 md:col-span-8 surface-card p-10 flex flex-col justify-between group">
            <div>
              <Database className="text-black mb-8 w-10 h-10" strokeWidth={1.5} />
              <h3 className="text-2xl font-semibold mb-3 tracking-tight">Structured Telemetry</h3>
              <p className="text-muted leading-relaxed max-w-md">
                Direct ingestion layer for on-the-ground NGOs. Submits standardized region matrices which are instantly validated preventing statistical manipulation. 
              </p>
            </div>
          </div>

          {/* Feature 2 (Spans 4) */}
          <div className="col-span-4 md:col-span-4 surface-card p-10 bg-black text-white group">
            <Activity className="text-white mb-8 w-10 h-10 opacity-80" strokeWidth={1.5} />
            <h3 className="text-2xl font-semibold mb-3 tracking-tight">Predictive Triage</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              Machine learning microservices deterministically calculate socio-economic severity bands, enforcing strict SLA task assignments.
            </p>
            <div className="mt-8 flex gap-2">
              <span className="status-badge status-critical bg-red-500/10 border-red-500/20 text-red-400">CRITICAL</span>
              <span className="status-badge status-high bg-orange-500/10 border-orange-500/20 text-orange-400">HIGH</span>
            </div>
          </div>

          {/* Feature 3 (Spans 6) */}
          <div className="col-span-4 md:col-span-6 surface-card p-10 group">
            <CheckCircle2 className="text-black mb-8 w-10 h-10" strokeWidth={1.5} />
            <h3 className="text-2xl font-semibold mb-3 tracking-tight">Cross-Guild Collaboration</h3>
            <p className="text-muted leading-relaxed">
              Eliminate redundant interventions. Rival organizations can claim partner status on established tasks, sharing resources transparently.
            </p>
          </div>

          {/* Feature 4 (Spans 6) */}
          <div className="col-span-4 md:col-span-6 surface-card p-10 group border-l-[3px] border-l-black">
            <ShieldCheck className="text-black mb-8 w-10 h-10" strokeWidth={1.5} />
            <h3 className="text-2xl font-semibold mb-3 tracking-tight">DPDP Act Compliant</h3>
            <p className="text-muted leading-relaxed">
              Row-Level Security isolates personally identifiable data geographically. Only aggregated, stripped telemetry reaches the public ledger.
            </p>
          </div>
        </div>
      </section>

      {/* Disciplined Footer */}
      <footer className="border-t border-border py-12 bg-white mt-12">
        <div className="swiss-container flex flex-col md:flex-row justify-between items-center text-sm font-medium text-muted">
          <div>bridge_needs. © {new Date().getFullYear()}</div>
          <div className="flex gap-8 mt-4 md:mt-0">
            <Link href="#" className="hover:text-black transition-colors">Documentation</Link>
            <Link href="#" className="hover:text-black transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-black transition-colors">System Output</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
