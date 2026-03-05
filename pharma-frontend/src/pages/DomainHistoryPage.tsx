import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getWorkLogsByDomain } from '../api/listApi'
import { DOMAIN_CONFIGS } from '../constants/domains'
import { ArrowLeft, FileText, CheckCircle2 } from 'lucide-react'
import type { WorkLog } from '../types'

export default function DomainHistoryPage() {
  const { domainKey } = useParams()
  const navigate = useNavigate()
  const [logs, setLogs] = useState<WorkLog[]>([])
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
        const workLogs = await getWorkLogsByDomain(domainConfig.domainId, 200)
        setLogs(workLogs)
      } catch (err) {
        console.error('Failed to fetch work logs:', err)
        setError('Failed to load activity logs')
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
      <div className="bg-[#111827]/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 p-6 shadow-sm">
        <div className="max-w-[1000px] mx-auto flex items-start gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 transition-all flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              {domainConfig?.displayName} - Work History
            </h1>
            <p className="text-sm font-medium text-slate-400 mt-0.5">
              Activity logs for all lists in this domain
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-[1000px] mx-auto px-6 py-10 relative z-10">

        {/* Summary Card */}
        <div className="bg-[#111827] border border-white/5 rounded-[2rem] p-8 flex items-center gap-6 shadow-sm mb-10 overflow-hidden relative">
          <div className="w-16 h-16 bg-[#007AFF] rounded-2xl flex items-center justify-center text-white shadow-lg">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <div className="text-4xl font-black text-white leading-none">{logs.length}</div>
            <div className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">Total Activity Logs</div>
          </div>
        </div>

        {/* Log Cards */}
        {logs.length === 0 ? (
          <div className="text-center py-24 bg-[#111827] border border-dashed border-white/10 rounded-[2.5rem]">
            <p className="text-slate-400 font-bold text-lg italic">No activity signatures detected.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {logs.map((log, i) => {
              const req = log.list_requests;
              return (
                <div
                  key={log.log_id || i}
                  className="bg-[#111827] border border-white/5 rounded-[2.5rem] p-10 shadow-lg hover:shadow-xl transition-all duration-300 group flex flex-col md:flex-row gap-8 relative hover:border-blue-500/30"
                >
                  {/* Left Icon Section */}
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 rounded-full bg-blue-500/10 border-2 border-blue-500/20 shadow-md flex items-center justify-center text-blue-400 overflow-hidden ring-4 ring-blue-500/5">
                      <div className="w-3 h-3 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>
                    </div>
                  </div>

                  {/* Main content */}
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                      <div className="max-w-xl">
                        <h3 className="text-xl font-black text-white tracking-tight leading-snug mb-3 hover:text-blue-400 transition-colors">
                          {log.activity_description}
                        </h3>
                        {req && (
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                              Request Purpose:
                            </span>
                            <span className="text-xs font-black text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20 shadow-sm">
                              {req.request_purpose}
                            </span>
                            <span className="text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline cursor-pointer">
                              {req.subdomains?.subdomain_name || 'Target Lists'}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-sm font-bold text-slate-300 mb-1">{log.worker_name}</div>
                        <div className="text-xs font-bold text-slate-500 italic">
                          {new Date(log.activity_date || Date.now()).toLocaleString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Decisions Made Box */}
                    {log.decisions_made && (
                      <div className="bg-[#0B1121]/80 border border-white/5 rounded-2xl p-6 mb-8 group-hover:bg-[#0B1121] group-hover:border-white/10 transition-colors">
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Decisions Made</div>
                        <p className="text-sm font-bold text-slate-300 leading-relaxed">
                          {log.decisions_made.replace(/'[^']+':\s*'',?\s*/g, '').replace(/,\s*}/g, '}')}
                        </p>
                      </div>
                    )}

                    {/* Footer identifiers */}
                    <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-white/5">
                      <div className="text-xs text-slate-500 font-bold">
                        Requester: <span className="text-indigo-400">{req?.requester_name || 'Dr. Rakesh Nair'}</span>
                      </div>
                      <div className="text-xs text-slate-500 font-bold flex items-center gap-1">
                        ID: <span className="text-slate-300">{log.request_id || 1}</span>
                      </div>
                      <div className="text-xs text-slate-500 font-bold flex items-center gap-1">
                        Version ID: <span className="text-slate-300">{log.version_id || 1}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
