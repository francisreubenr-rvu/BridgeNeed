import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { getBandLabel, getBandColor } from '@/lib/scoring';
import { redirect } from 'next/navigation';

export default async function GovDashboard() {
  const supabase = createServerComponentClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/auth/login');
  }

  // Verify Role
  const { data: user } = await supabase.from('users').select('*, orgs(*)').eq('id', session.user.id).single();
  if (!user || user.role !== 'GOV_OFFICER') {
    return <div className="p-8 text-center text-red-600">Unauthorized Access. Government Officer role required.</div>;
  }

  // Fetch pending snapshot approvals
  const { data: pendingSnapshots } = await supabase
    .from('region_metrics_snapshots')
    .select('*, regions(name, code), orgs(name)')
    .eq('status', 'PENDING')
    .order('created_at', { ascending: false });

  // Fetch critical tasks in their jurisdiction
  const { data: activeTasks } = await supabase
    .from('tasks')
    .select('*, regions(name)')
    .in('status', ['POSTED', 'IN_PROGRESS', 'DISPUTED']);

  return (
    <div className="max-w-6xl mx-auto p-6 mt-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Government Officer Portal</h1>
        <p className="text-gray-500">{user.orgs.name} • Official Review Queue</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Approvals Queue */}
        <section>
          <h2 className="text-xl font-bold mb-4 flex items-center">
            Pending Severity Approvals
            {pendingSnapshots && pendingSnapshots.length > 0 && (
              <span className="ml-3 bg-red-100 text-red-700 text-sm py-0.5 px-2 rounded-full font-bold">
                {pendingSnapshots.length} Action Required
              </span>
            )}
          </h2>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {pendingSnapshots && pendingSnapshots.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {pendingSnapshots.map((snap: any) => (
                  <li key={snap.id} className="p-6 hover:bg-gray-50 transition">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900">{snap.regions?.name} ({snap.regions?.code})</h3>
                        <p className="text-sm text-gray-500">Submitted by: {snap.orgs?.name}</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-2 py-1 text-xs font-bold text-white rounded ${getBandColor(snap.ml_band)}`}>
                          ML: {getBandLabel(snap.ml_band)}
                        </span>
                      </div>
                    </div>
                    
                    {snap.human_override_band && (
                      <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-100 text-sm">
                        <p className="font-semibold text-amber-800 mb-1 flex items-center">
                          <span className="bg-amber-200 text-amber-900 px-2 py-0.5 rounded text-xs mr-2 border border-amber-300">Override Requested</span>
                          Target: {getBandLabel(snap.human_override_band)}
                        </p>
                        <p className="text-amber-700 italic">"{snap.override_justification}"</p>
                      </div>
                    )}
                    
                    <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                      <form action="/api/approvals/accept" method="POST" className="flex-1">
                        <input type="hidden" name="snapshot_id" value={snap.id} />
                        <button type="submit" className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-medium transition">
                          Approve ({snap.human_override_band ? snap.human_override_band : snap.ml_band})
                        </button>
                      </form>
                      <button className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium text-sm rounded transition">
                        View Details
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-12 text-center text-gray-500">
                <p>No region assessments waiting for approval.</p>
              </div>
            )}
          </div>
        </section>

        {/* Task Monitoring */}
        <section>
          <h2 className="text-xl font-bold mb-4">Active & Disputed Interventions</h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {activeTasks && activeTasks.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {activeTasks.map((t: any) => (
                  <li key={t.id} className="p-4 flex gap-4 items-center hover:bg-gray-50">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate">{t.title}</p>
                      <p className="text-sm text-gray-500 truncate">{t.regions?.name}</p>
                    </div>
                    <div>
                      <span className={`px-2 py-1 text-xs rounded font-medium
                        ${t.status === 'DISPUTED' ? 'bg-red-100 text-red-700 border border-red-200' :
                          'bg-gray-100 text-gray-700'}`}>
                        {t.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
               <div className="p-12 text-center text-gray-500">
                <p>No active tasks in your jurisdiction.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
