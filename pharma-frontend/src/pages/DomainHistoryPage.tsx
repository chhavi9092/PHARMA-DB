import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getVersionsByDomain } from '../api/listApi'
import { DOMAIN_CONFIGS } from '../constants/domains'
import { ArrowLeft, Clock, User, ChevronLeft } from 'lucide-react'

export default function DomainHistoryPage() {
  const { domainKey } = useParams()
  const navigate = useNavigate()
  const [versions, setVersions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const domainConfig = DOMAIN_CONFIGS.find(d => d.key === domainKey)

  useEffect(() => {
    (async () => {
      if (!domainConfig) {
        setError('Domain not found')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const logs = await getVersionsByDomain(domainConfig.domainId, 200)
        setVersions(logs)
      } catch (err) {
        console.error('Failed to fetch versions:', err)
        setError('Failed to load version history')
      } finally {
        setLoading(false)
      }
    })()
  }, [domainConfig])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1121] flex items-center justify-center p-6">
        <div className="text-blue-500 animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B1121] text-slate-100 font-sans pb-20">

      {/* Header */}
      <div className="border-b border-white/5 bg-[#111827]/80 backdrop-blur-xl sticky top-0 z-40 p-6 shadow-xl flex items-center">
        <div className="max-w-[1400px] w-full mx-auto">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-bold active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Dashboard
          </button>
        </div>
      </div>

      <main className="max-w-[1400px] mx-auto px-6 py-10 relative z-10">

        {/* Page Title */}
        <div className="mb-10">
          <h1 className="text-3xl font-black text-white flex items-center gap-3 tracking-tight">
            <Clock className="w-8 h-8 text-blue-500" />
            Version History
          </h1>
          <p className="text-slate-400 font-medium mt-2 pl-[44px]">
            {domainConfig?.displayName}
          </p>
        </div>

        {/* Empty State */}
        {versions.length === 0 ? (
          <div className="text-center py-20 bg-[#111827] border border-white/5 rounded-[1.5rem] shadow-xl">
            <p className="text-slate-400 font-bold text-lg">No version history found.</p>
          </div>
        ) : (
          /* Table Container */
          <div className="bg-[#111827] border border-white/5 rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="py-5 px-6 text-xs font-black text-slate-500 uppercase tracking-widest w-[100px]">Version</th>
                    <th className="py-5 px-6 text-xs font-black text-slate-500 uppercase tracking-widest min-w-[300px]">List / Subdomain</th>
                    <th className="py-5 px-6 text-xs font-black text-slate-500 uppercase tracking-widest w-[140px]">Change Type</th>
                    <th className="py-5 px-6 text-xs font-black text-slate-500 uppercase tracking-widest min-w-[250px]">Rationale</th>
                    <th className="py-5 px-6 text-xs font-black text-slate-500 uppercase tracking-widest w-[180px]">Created By</th>
                    <th className="py-5 px-6 text-xs font-black text-slate-500 uppercase tracking-widest w-[200px]">Date</th>
                    <th className="py-5 px-6 text-xs font-black text-slate-500 uppercase tracking-widest w-[100px]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {versions.map((log, i) => {
                    const req = log.list_requests;
                    const purpose = req?.request_purpose || 'Unknown Request';
                    const subdomain = req?.subdomains?.subdomain_name || 'Unassigned';

                    return (
                      <tr key={log.version_id || i} className="hover:bg-slate-800/30 transition-colors cursor-pointer" onClick={() => navigate(`/list/${req?.request_id || 1}`)}>
                        {/* VERSION */}
                        <td className="py-5 px-6 align-top">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 bg-blue-500/10 text-blue-400 font-black text-xs rounded border border-blue-500/20">
                            v{log.version_number || 1}
                          </span>
                        </td>

                        {/* LIST / SUBDOMAIN */}
                        <td className="py-5 px-6 align-top">
                          <div className="text-sm font-bold text-white mb-1 line-clamp-2">
                            {purpose}
                          </div>
                          <div className="text-xs font-medium text-slate-500">
                            {subdomain}
                          </div>
                        </td>

                        {/* CHANGE TYPE */}
                        <td className="py-5 px-6 align-top">
                          <span className="text-sm font-black text-slate-300">
                            {i === versions.length - 1 ? 'Initial' : 'Update'}
                          </span>
                        </td>

                        {/* RATIONALE */}
                        <td className="py-5 px-6 align-top">
                          <div className="text-sm font-medium text-slate-300 line-clamp-3 leading-relaxed">
                            {log.change_rationale || 'No rationale provided'}
                          </div>
                        </td>

                        {/* CREATED BY */}
                        <td className="py-5 px-6 align-top">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-slate-500 shrink-0" />
                            <span className="text-sm font-medium text-slate-400 line-clamp-1">
                              {log.created_by || req?.requester_name || 'System'}
                            </span>
                          </div>
                        </td>

                        {/* DATE */}
                        <td className="py-5 px-6 align-top">
                          <span className="text-sm font-medium text-slate-400">
                            {new Date(log.created_at || Date.now()).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>

                        {/* STATUS */}
                        <td className="py-5 px-6 align-top">
                          <span className={`px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded border shadow-sm ${i === 0 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}>
                            {i === 0 ? 'Current' : 'Legacy'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
