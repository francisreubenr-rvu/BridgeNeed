import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { getBandColor, getBandLabel } from '@/lib/scoring'; // assuming similar export signature
import { redirect } from 'next/navigation';

export default async function NgoDashboard() {
  const supabase = createServerComponentClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/auth/login');
  }

  // Verify Role
  const { data: user } = await supabase.from('users').select('*, orgs(*)').eq('id', session.user.id).single();
  if (!user || user.role !== 'NGO_COORD') {
    return <div className="p-8 text-center text-red-600">Unauthorized Access. NGO Coordinator role required.</div>;
  }

  // Fetch Tasks involved in
  const { data: tasks } = await supabase
    .from('task_org_collaborators')
    .select('role, tasks(*, regions(name))')
    .eq('org_id', user.org_id);

  // Guild Stats
  const { data: guildStats } = await supabase
    .from('guild_stats')
    .select('*')
    .eq('org_id', user.org_id)
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(1)
    .single();

  return (
    <div className="max-w-6xl mx-auto p-6 mt-8">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Coordinator Dashboard</h1>
          <p className="text-gray-500">{user.orgs.name} • {user.orgs.geo_scope}</p>
        </div>
        <div className="text-right">
          <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide
            ${user.orgs.tier === 'PLATINUM' ? 'bg-slate-800 text-slate-100' :
              user.orgs.tier === 'GOLD' ? 'bg-yellow-100 text-yellow-800' :
              user.orgs.tier === 'SILVER' ? 'bg-gray-200 text-gray-800' :
              'bg-amber-100 text-amber-800'}`}>
            Guild Tier: {user.orgs.tier}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase">Tasks Completed</h3>
          <p className="text-4xl font-bold mt-2">{guildStats?.tasks_completed || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase">Median Delivery Time</h3>
          <p className="text-4xl font-bold mt-2">{guildStats?.median_completion_days ? `${guildStats.median_completion_days} days` : 'N/A'}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase">Avg Auditor Score</h3>
          <p className="text-4xl font-bold mt-2">{guildStats?.avg_auditor_score ? `${guildStats.avg_auditor_score}/100` : 'No Audits'}</p>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Active Guild Tasks</h2>
        <Link href="/submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
          + Submit New Assessment
        </Link>
      </div>

      <div className="bg-white shadow-sm rounded-2xl border border-gray-100 overflow-hidden">
        {tasks && tasks.length > 0 ? (
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Task</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Region</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Your Role</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tasks.map((t: any) => (
                <tr key={t.tasks.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{t.tasks.title}</p>
                    <p className="text-sm text-gray-500 truncate max-w-xs">{t.tasks.description}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{t.tasks.regions?.name}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded font-medium">{t.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded font-medium
                      ${t.tasks.status === 'VERIFIED' ? 'bg-green-100 text-green-700' :
                        t.tasks.status === 'IN_PROGRESS' ? 'bg-indigo-100 text-indigo-700' :
                        t.tasks.status === 'DISPUTED' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'}`}>
                      {t.tasks.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/tasks/${t.tasks.id}`} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">Manage &rarr;</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-12 text-center text-gray-500">
            <p>Your NGO hasn't joined or created any tasks yet.</p>
            <Link href="/map" className="inline-block mt-4 text-indigo-600 hover:underline">Explore the Public Board to find tasks to partner on.</Link>
          </div>
        )}
      </div>
    </div>
  );
}
