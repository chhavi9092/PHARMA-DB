import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getListDetail, deleteList } from '../api/listApi'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'
import { getDomainDisplayName, migrateDomainName } from '../constants/domains'
import { ArrowLeft, RefreshCw, Trash2, Database, ShieldCheck, Activity, ChevronRight, Binary } from 'lucide-react'

export default function ListDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [list, setList] = useState<any>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const fetchListDetail = useCallback(async () => {
    if (!id) return
    try {
      const res = await getListDetail(id)
      setList(res)
    } catch (error) {
      console.error('Failed to fetch list:', error)
      setToast({ message: 'Failed to load list details.', type: 'error' })
    }
  }, [id])

  useEffect(() => {
    void fetchListDetail()
  }, [fetchListDetail])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchListDetail()
    setTimeout(() => setIsRefreshing(false), 500)
  }

  const handleDeleteList = async () => {
    if (!id) return
    setIsDeleting(true)
    try {
      await deleteList(id)
      setToast({ message: 'List synchronization terminated and data purged.', type: 'success' })
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (error) {
      setIsDeleting(false)
      setToast({ message: 'Critical failure during data purge. Try again.', type: 'error' })
    }
  }

  if (!list) return (
    <div className="min-h-screen bg-[#0B1121] flex items-center justify-center p-6">
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 bg-indigo-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
          <div className="relative w-full h-full rounded-2xl border-2 border-indigo-500/30 flex items-center justify-center overflow-hidden">
            <div className="w-full h-full border-t-2 border-indigo-500 animate-spin"></div>
          </div>
        </div>
        <p className="text-xs font-black text-indigo-400 uppercase tracking-[0.4em] animate-pulse">Decoding Protocol...</p>
      </div>
    </div>
  )

  const displayTitle = list.subdomain?.subdomain_name || list.request_purpose || list.purpose || list.title || 'NULL_PTR'
  const rawCategory = list.category || list.domain || 'General'
  const migratedCategory = migrateDomainName(rawCategory)
  const displayCategory = getDomainDisplayName(migratedCategory)
  const displayOwner = list.requester_name || list.owner_name || 'SYSTEM'
  const items = list.current_snapshot?.items || []

  const tableColumns = items.length > 0
    ? Object.keys(items[0]).filter(key => !['entry_id', 'version_id'].includes(key))
    : []

  const formatColumnHeader = (key: string) => {
    return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  }

  return (
    <div className="min-h-screen bg-[#0B1121] text-white selection:bg-indigo-500/30 selection:text-white">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute top-[-10%] right-[-10%] w-[1000px] h-[1000px] bg-indigo-600/[0.03] rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[-5%] left-[-5%] w-[800px] h-[800px] bg-purple-600/[0.03] rounded-full blur-[120px]"></div>
      </div>

      {/* Global Navbar */}
      <header className="sticky top-0 z-50 backdrop-blur-2xl bg-[#0B1121]/80 border-b border-white/[0.05] shadow-2xl">
        <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 text-slate-400 hover:text-white font-black text-[10px] uppercase tracking-widest transition-all group py-2"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center group-hover:bg-indigo-500/10 transition-all">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </div>
            Exit Cluster
          </button>

          <div className="flex gap-4">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center hover:bg-white/[0.08] transition-all group disabled:opacity-30"
            >
              <RefreshCw className={`w-4 h-4 text-slate-400 group-hover:text-white ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-6 rounded-2xl bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20 font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 group shadow-xl hover:shadow-rose-500/20"
            >
              <Trash2 className="w-4 h-4" />
              Purge Protocol
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-8 py-16 relative z-10">
        {/* Intelligence Banner */}
        <div className="mb-20">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-12">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-8">
                <div className="px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] shadow-inner">
                  {displayCategory} Dominance
                </div>
                <div className="h-px w-8 bg-white/10"></div>
                <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                  <ShieldCheck className="w-3.5 h-3.5" /> Security Rating: Alpha
                </div>
              </div>

              <h1 className="text-7xl font-black text-white mb-8 tracking-tighter leading-[0.9] max-w-4xl">
                {displayTitle}
              </h1>

              <div className="flex flex-wrap items-center gap-10">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-indigo-400 shadow-inner">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Origin Operator</div>
                    <div className="text-sm font-black text-white uppercase tracking-wider">{displayOwner}</div>
                  </div>
                </div>
                <div className="h-10 w-px bg-white/5 hidden sm:block"></div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-emerald-400 shadow-inner">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Payload Status</div>
                    <div className="text-sm font-black text-white uppercase tracking-wider">{items.length} Data Points</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Micro Terminal Display */}
            <div className="xl:w-96 bg-[#111827] rounded-[2.5rem] border border-white/5 p-8 shadow-[0_0_50px_rgba(0,0,0,0.3)] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/[0.03] rounded-full blur-3xl group-hover:bg-indigo-500/[0.08] transition-all"></div>
              <div className="relative space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Snapshot_Stats</span>
                  <Binary className="w-4 h-4 text-indigo-500/50" />
                </div>
                <div className="space-y-4">
                  <TerminalRow label="D_ID" value={`#${id?.padStart(4, '0')}`} />
                  <TerminalRow label="Cluster" value={migratedCategory} />
                  <TerminalRow label="Integrity" value="99.9%" color="text-emerald-400" />
                  <TerminalRow label="Sync_Time" value="4ms" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Neural Dataset View */}
        <div className="bg-[#111827]/80 rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.5)] border border-white/[0.05] overflow-hidden backdrop-blur-2xl relative group/table">
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none"></div>

          <div className="p-10 border-b border-white/[0.05] flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center justify-center text-white">
                <Binary className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-widest">Neural Dataset</h2>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">HCI-Verified Clinical Records</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Sync: ACTIVE</span>
              </div>
            </div>
          </div>

          <div className="relative">
            {items.length === 0 ? (
              <div className="py-40 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-white/[0.02] border border-white/[0.05] flex items-center justify-center text-slate-700 mb-8 relative">
                  <div className="absolute inset-0 bg-indigo-500 rounded-full blur-3xl opacity-5"></div>
                  <Database className="w-10 h-10 relative z-10" />
                </div>
                <h3 className="text-2xl font-black text-white mb-3">LIST_EMPTY_STATE</h3>
                <p className="text-slate-500 text-sm font-medium tracking-wide max-w-sm">
                  This registry has no active data points. Deploy entries via the command interface.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full border-collapse">
                  <thead>
                    <tr>
                      {tableColumns.map(col => (
                        <th key={col} className="px-10 py-8 text-left text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/[0.05] bg-white/[0.01]">
                          {formatColumnHeader(col)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03]">
                    {items.map((it: any, index: number) => (
                      <tr
                        key={index}
                        className="group/row hover:bg-white/[0.02] transition-colors"
                      >
                        {tableColumns.map(col => (
                          <td key={col} className="px-10 py-7 whitespace-nowrap">
                            <div className="text-sm font-bold text-slate-300 group-hover/row:text-white group-hover/row:translate-x-1 transition-all duration-300">
                              {it[col] || <span className="text-slate-700 font-black italic text-xs tracking-widest select-none">NULL</span>}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer Metadata */}
          <div className="p-10 bg-white/[0.02] border-t border-white/[0.05] flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-sm">Cluster ID: {migratedCategory}_{id}</span>
              </div>
            </div>
            <button
              onClick={() => navigate(`/domain/${encodeURIComponent(migratedCategory)}`)}
              className="flex items-center gap-3 text-indigo-400 font-black text-[10px] uppercase tracking-[0.2em] group/btn transition-all hover:text-indigo-300"
            >
              Return to Analytics <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </main>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteList}
        isLoading={isDeleting}
        title="Terminate Protocol?"
        message={`Warning: You are about to initiate a full data purge for "${displayTitle}". This process is irreversible and all neural nodes will be disconnected.`}
        confirmText="Confirm Purge"
        confirmColor="red"
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

const TerminalRow = ({ label, value, color = "text-white" }: { label: string, value: string, color?: string }) => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
    <div className="h-px flex-1 bg-white/5"></div>
    <span className={`text-[10px] font-black uppercase tracking-widest ${color}`}>{value}</span>
  </div>
)
