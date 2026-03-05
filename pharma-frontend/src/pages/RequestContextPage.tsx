import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getListRequestsByDomain, getSubdomains } from '../api/listApi'
import { DOMAIN_CONFIGS } from '../constants/domains'
import type { ListSummary, Subdomain } from '../types'
import { ArrowLeft, ClipboardList, User, ChevronRight, LayoutGrid } from 'lucide-react'

export default function RequestContextPage() {
  const { domainKey } = useParams()
  const navigate = useNavigate()
  const [listRequests, setListRequests] = useState<ListSummary[]>([])
  const [subdomains, setSubdomains] = useState<Subdomain[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedSubdomain, setSelectedSubdomain] = useState<number | null>(null)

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
        const requests = await getListRequestsByDomain(domainConfig.domainId, 200)
        setListRequests(requests)
        const subdomainData = await getSubdomains(domainConfig.domainId)
        setSubdomains(subdomainData)
      } catch (err) {
        console.error('Failed to fetch list requests:', err)
        setError('Failed to load list requests')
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

  const filteredRequests = selectedSubdomain
    ? listRequests.filter(req => {
      const subdomainId = req.subdomain?.subdomain_id || (req as any).subdomains?.subdomain_id
      return subdomainId === selectedSubdomain
    })
    : listRequests

  const requestsBySubdomain = filteredRequests.reduce((acc, req) => {
    const subdomainData = req.subdomain || (req as any).subdomains
    const subdomainName = subdomainData?.subdomain_name || 'UNDEFINED'
    if (!acc[subdomainName]) acc[subdomainName] = []
    acc[subdomainName].push(req)
    return acc
  }, {} as Record<string, ListSummary[]>)

  return (
    <div className="min-h-screen bg-[#0B1121] text-slate-100 font-sans pb-20">
      {/* Header */}
      <div className="border-b border-white/5 bg-[#111827]/80 backdrop-blur-xl sticky top-0 z-40 p-6 shadow-xl">
        <div className="max-w-[1200px] mx-auto flex items-start gap-5">
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-1 p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-slate-400 hover:text-white transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[1.7rem] font-black text-white tracking-tight flex items-center gap-2">
              {domainConfig?.displayName} - Request Context
            </h1>
            <p className="text-sm font-medium text-slate-400 mt-1">
              View all list requests and their details for this domain
            </p>
          </div>
        </div>
      </div>

      <main className="max-w-[1200px] mx-auto px-6 py-10 relative z-10">

        {/* Top Stats / Filter Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Total Requests Stat */}
          <div className="bg-[#111827] border border-white/5 rounded-[1.5rem] p-6 flex items-center gap-6 shadow-xl">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg border border-blue-500/50">
              <ClipboardList className="w-8 h-8" />
            </div>
            <div>
              <div className="text-4xl font-black text-white">{listRequests.length}</div>
              <div className="text-sm font-bold text-slate-400 mt-1">Total List Requests</div>
            </div>
          </div>

          {/* Filter */}
          <div className="bg-[#111827] border border-white/5 rounded-[1.5rem] p-6 shadow-xl flex flex-col justify-center">
            <label className="text-sm font-bold text-slate-400 mb-3 block">
              Filter by Subdomain
            </label>
            <div className="relative">
              <select
                value={selectedSubdomain || ''}
                onChange={(e) => setSelectedSubdomain(e.target.value ? Number(e.target.value) : null)}
                className="w-full bg-[#0B1121] border border-white/10 rounded-xl px-5 py-4 text-white font-bold appearance-none focus:outline-none focus:border-blue-500/50 transition-colors shadow-inner"
              >
                <option value="">All Subdomains</option>
                {subdomains.map(subdomain => (
                  <option key={subdomain.subdomain_id} value={subdomain.subdomain_id}>
                    {subdomain.subdomain_name}
                  </option>
                ))}
              </select>
              <ChevronRight className="w-5 h-5 text-slate-500 absolute right-5 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* List Groups */}
        {filteredRequests.length === 0 ? (
          <div className="text-center py-20 bg-[#111827] border border-white/5 rounded-[1.5rem] shadow-xl">
            <p className="text-slate-400 font-bold text-lg">No requests found matching the criteria.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(requestsBySubdomain).map(([subdomainName, requests]) => (
              <div key={subdomainName} className="space-y-4">

                {/* Group Header Card */}
                <div className="bg-[#111827] border border-white/5 rounded-2xl p-5 flex items-center gap-5 shadow-lg">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md border border-blue-500/30">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white tracking-tight">{subdomainName}</h2>
                    <p className="text-xs font-bold text-slate-500 mt-0.5">{requests.length} request{requests.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>

                {/* List Item Cards */}
                <div className="space-y-4">
                  {requests.map((request) => (
                    <div
                      key={request.request_id}
                      onClick={() => navigate(`/list/${request.request_id}`)}
                      className="bg-[#111827] border border-white/5 rounded-2xl p-6 lg:p-8 hover:border-blue-500/40 hover:bg-slate-800/60 transition-all duration-300 cursor-pointer shadow-lg group relative overflow-hidden"
                    >
                      {/* Hover subtle glow */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>

                      <div className="relative z-10">
                        <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-lg font-black text-[10px] uppercase tracking-widest shadow-sm">
                              ID: {request.request_id}
                            </span>
                            <span className="text-sm font-bold text-purple-300 px-1">
                              {subdomainName}
                            </span>
                            <StatusBadge status={request.status} />
                          </div>
                          <div className="text-xs font-bold text-slate-500 flex items-center gap-2">
                            {new Date(request.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs font-black text-blue-400 uppercase tracking-widest mb-2">
                          <User className="w-3.5 h-3.5" />
                          <span>{request.requester_name || 'Unassigned'}</span>
                        </div>

                        <h3 className="text-2xl font-black text-white mb-8 group-hover:text-blue-300 transition-colors tracking-tight">
                          {request.request_purpose}
                        </h3>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-white/5">
                          <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-widest">
                              <User className="w-3.5 h-3.5" />
                              <span>HCPs in this list</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {((request as any).hcp_names?.length > 0) ? (
                                <>
                                  {((request as any).hcp_names as string[]).slice(0, 5).map((name, i) => (
                                    <span key={i} className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-full text-xs font-bold">
                                      {name}
                                    </span>
                                  ))}
                                  {(request as any).hcp_names.length > 5 && (
                                    <span className="px-3 py-1 bg-slate-800 border border-slate-700 text-slate-400 rounded-full text-xs font-bold">
                                      +{(request as any).hcp_names.length - 5} more
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span className="text-slate-600 text-xs italic">No entries yet</span>
                              )}
                            </div>
                          </div>
                          <div className="text-sm font-black text-blue-400 hover:text-blue-300 flex items-center gap-1.5 transition-colors uppercase tracking-widest whitespace-nowrap">
                            View Details <ChevronRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

const StatusBadge = ({ status }: { status?: string }) => {
  const isCompleted = status === 'Completed'
  const isInProgress = status === 'In Progress'

  const baseClasses = "px-3 py-1 rounded-lg border font-bold text-[11px] shadow-sm ml-2"

  if (isCompleted) {
    return <span className={`${baseClasses} bg-emerald-500/10 text-emerald-400 border-emerald-500/20`}>{status}</span>
  } else if (isInProgress) {
    return <span className={`${baseClasses} bg-blue-500/10 text-blue-400 border-blue-500/20`}>{status}</span>
  } else {
    return <span className={`${baseClasses} bg-slate-800 text-slate-300 border-slate-700`}>{status || 'Requested'}</span>
  }
}
