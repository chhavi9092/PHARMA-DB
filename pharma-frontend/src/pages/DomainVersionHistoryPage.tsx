import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getVersionsByDomain } from '../api/listApi'
import { getDomainDisplayName, getDomainConfig } from '../constants/domains'
import { ArrowLeft, Clock, Activity, ShieldCheck, ChevronRight, Binary, Users, Save, FileText, LayoutGrid } from 'lucide-react'

const safeStr = (val: any, fallback = '—'): string => {
  if (val === null || val === undefined) return fallback
  if (typeof val === 'string') return val || fallback
  if (typeof val === 'object') {
    return val.type || val.change_type || val.label || val.name || JSON.stringify(val)
  }
  return String(val) || fallback
}

export default function DomainVersionHistoryPage() {
  const { domainKey } = useParams()
  const navigate = useNavigate()
  const [versions, setVersions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const decodedDomainKey = domainKey ? decodeURIComponent(domainKey) : ''
  const domainConfig = getDomainConfig(decodedDomainKey)
  const displayDomainName = getDomainDisplayName(decodedDomainKey)

  useEffect(() => {
    (async () => {
      if (!domainConfig) return
      try {
        setLoading(true)
        setError(null)
        const versionsRes = await getVersionsByDomain(domainConfig.domainId)
        setVersions(versionsRes)
      } catch (err: any) {
        console.error('Failed to fetch version history:', err)
        setError('Failed to load version history.')
      } finally {
        setLoading(false)
      }
    })()
  }, [domainConfig])

  const changeTypeBadge = (type: string) => {
    const map: Record<string, string> = {
      Update: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      Create: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      Delete: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    }
    return map[type] ?? 'bg-slate-800/20 text-slate-500 border-white/5'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1121] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 bg-indigo-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
            <div className="relative w-full h-full rounded-2xl border-2 border-indigo-500/30 flex items-center justify-center overflow-hidden">
              <div className="w-full h-full border-t-2 border-indigo-500 animate-spin"></div>
            </div>
          </div>
          <p className="text-xs font-black text-indigo-400 uppercase tracking-[0.4em] animate-pulse">Indexing Neural Versions...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0B1121] text-white selection:bg-indigo-500/30">
      <div className="fixed inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute top-[-5%] left-[-5%] w-[800px] h-[800px] bg-indigo-600/[0.03] rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] bg-blue-600/[0.02] rounded-full blur-[120px]"></div>
      </div>

      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#0B1121]/80 border-b border-white/[0.05] shadow-2xl">
        <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center hover:bg-white/[0.08] transition-all group"
            >
              <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:-translate-x-1 transition-all" />
            </button>
            <div className="h-8 w-px bg-white/10"></div>
            <div>
              <h1 className="text-xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent uppercase tracking-wider">
                Version Control / <span className="text-indigo-400">{displayDomainName}</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
              Dataset: Synchronized
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 py-16 relative z-10">
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-indigo-500" />
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">Temporal_Registry</span>
            </div>
            <h2 className="text-6xl font-black text-white tracking-tighter leading-none uppercase">Versioning</h2>
          </div>

          <div className="flex gap-4">
            <HeaderStat label="VERSIONS" value={versions.length} icon={<LayoutGrid className="w-4 h-4" />} />
            <HeaderStat label="DOMAIN_ID" value={domainConfig?.domainId} icon={<Binary className="w-4 h-4" />} />
          </div>
        </div>

        {error && (
          <div className="mb-10 p-6 rounded-[1.5rem] bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center gap-4 backdrop-blur-md">
            <ShieldCheck className="w-6 h-6 text-rose-500" />
            <p className="text-sm font-black uppercase tracking-widest">{error}</p>
          </div>
        )}

        {versions.length === 0 && !error ? (
          <div className="py-40 flex flex-col items-center text-center bg-[#111827]/40 rounded-[3rem] border border-white/[0.03] backdrop-blur-xl">
            <div className="w-24 h-24 rounded-full bg-white/[0.02] border border-white/[0.05] flex items-center justify-center text-slate-700 mb-8">
              <Binary className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-white mb-3 uppercase tracking-widest">History_Void</h3>
            <p className="text-slate-500 max-w-sm font-medium tracking-wide">No version signatures detected for this domain sector.</p>
          </div>
        ) : (
          <div className="bg-[#111827]/40 rounded-[2.5rem] border border-white/[0.03] backdrop-blur-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-white/[0.02] border-b border-white/[0.05]">
                    {['Sequence', 'Contextual Purpose', 'Requester', 'Mutation', 'Rationale', 'Operator', 'Timestamp', 'Status'].map(h => (
                      <th key={h} className="px-8 py-6 text-left text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.02]">
                  {versions.map((version: any) => (
                    <tr
                      key={version.version_id}
                      onClick={() => version.request_id && navigate(`/list/${version.request_id}`)}
                      className="group hover:bg-white/[0.03] transition-all cursor-pointer"
                    >
                      <td className="px-8 py-8 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 text-[10px] font-black group-hover:bg-indigo-500 group-hover:text-white transition-all">
                            v{version.version_number ?? '0'}
                          </div>
                        </div>
                      </td>

                      <td className="px-8 py-8">
                        <div className="min-w-[200px]">
                          <div className="text-xs font-black text-white uppercase tracking-wider mb-1 line-clamp-1 group-hover:text-indigo-400 transition-colors">
                            {safeStr(version.list_requests?.request_purpose)}
                          </div>
                          <div className="text-[10px] text-slate-600 font-black uppercase tracking-widest flex items-center gap-2">
                            <LabelIcon icon={<FileText className="w-3 h-3" />} />
                            {safeStr(version.list_requests?.subdomains?.subdomain_name)}
                          </div>
                        </div>
                      </td>

                      <td className="px-8 py-8 whitespace-nowrap">
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{safeStr(version.list_requests?.requester_name)}</span>
                      </td>

                      <td className="px-8 py-8 whitespace-nowrap">
                        <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-[0.1em] rounded-lg border ${changeTypeBadge(safeStr(version.change_type || version.version_meta, 'Update'))}`}>
                          {safeStr(version.change_type || version.version_meta, 'Update')}
                        </span>
                      </td>

                      <td className="px-8 py-8">
                        <div className="text-[10px] font-medium text-slate-500 italic max-w-xs line-clamp-2 leading-relaxed tracking-wide group-hover:text-slate-300 transition-colors">
                          "{safeStr(version.change_rationale)}"
                        </div>
                      </td>

                      <td className="px-8 py-8 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-[10px] text-white font-black uppercase">
                            {safeStr(version.created_by || version.version_user, '?')[0]}
                          </div>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{safeStr(version.created_by || version.version_user)}</span>
                        </div>
                      </td>

                      <td className="px-8 py-8 whitespace-nowrap text-[10px] font-black text-slate-600 uppercase tracking-widest">
                        {version.created_at
                          ? new Date(version.created_at).toLocaleString('en-US', {
                            month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
                          })
                          : '—'}
                      </td>

                      <td className="px-8 py-8 whitespace-nowrap">
                        {version.is_current ? (
                          <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                            Active_Node
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-slate-700 text-[10px] font-black uppercase tracking-widest group-hover:text-slate-500 transition-colors">
                            <div className="w-1.5 h-1.5 bg-slate-800 rounded-full group-hover:bg-slate-600 transition-colors"></div>
                            Archived
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

const HeaderStat = ({ label, value, icon }: { label: string, value: any, icon: any }) => (
  <div className="bg-[#111827] rounded-3xl border border-white/5 px-8 py-6 flex items-center gap-5 shadow-xl hover:border-indigo-500/20 transition-all">
    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
      {icon}
    </div>
    <div>
      <div className="text-2xl font-black text-white leading-none mb-1">{value}</div>
      <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">{label}</div>
    </div>
  </div>
)

const LabelIcon = ({ icon }: { icon: any }) => (
  <div className="p-1 rounded-md bg-white/[0.02] border border-white/[0.05] text-slate-700">
    {icon}
  </div>
)
