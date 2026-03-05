import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { UserButton, useUser } from '@clerk/clerk-react'
import { getSubdomains } from '../api/listApi'
import InlineAddEntry from '../components/InlineAddEntry'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'
import { getDomainDisplayName, getDomainConfig } from '../constants/domains'
import axiosClient from '../api/axiosClient'

interface Subdomain {
  subdomain_id: number
  domain_id: number
  subdomain_name: string
}

interface SubdomainEntry {
  entry_id: number
  [key: string]: any
}

export default function DomainView() {
  const { domainKey } = useParams()
  const navigate = useNavigate()
  const { user } = useUser()
  const [subdomains, setSubdomains] = useState<Subdomain[]>([])
  const [selectedSubdomain, setSelectedSubdomain] = useState<Subdomain | null>(null)
  const [entries, setEntries] = useState<SubdomainEntry[]>([])
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null)
  const [loading, setLoading] = useState(true)
  const [entriesLoading, setEntriesLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isAddingEntry, setIsAddingEntry] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [selectedEntries, setSelectedEntries] = useState<Set<number>>(new Set())
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editedEntries, setEditedEntries] = useState<Record<number, Record<string, any>>>({})
  const [isSaving, setIsSaving] = useState(false)

  const decodedDomainKey = domainKey ? decodeURIComponent(domainKey) : ''
  const domainConfig = getDomainConfig(decodedDomainKey)
  const displayDomainName = getDomainDisplayName(decodedDomainKey)

  const getEntryTableName = (subdomainName: string): string | null => {
    const tableMapping: Record<string, string> = {
      'Target Lists': 'target_list_entries',
      'Call Lists': 'call_list_entries',
      'Formulary Decision-Maker Lists': 'formulary_decision_entries',
      'IDN/Health System Lists': 'idn_health_system_entries',
      'Event Invitation Lists': 'event_invitation_entries',
      'Digital Engagement Lists': 'digital_engagement_entries',
      'High-Value Prescriber Lists': 'high_value_prescriber_entries',
      'Competitor Target Lists': 'competitor_target_entries'
    }
    return tableMapping[subdomainName] || null
  }

  const fetchEntries = useCallback(async () => {
    if (!selectedSubdomain) {
      setEntries([])
      return
    }

    try {
      setEntriesLoading(true)
      const tableName = getEntryTableName(selectedSubdomain.subdomain_name)

      if (!tableName) {
        setToast({ message: `Unknown subdomain type: ${selectedSubdomain.subdomain_name}`, type: 'error' })
        setEntries([])
        return
      }

      const response = await axiosClient.get(`/api/${tableName}`)
      const data: SubdomainEntry[] = response.data || []

      // Sort entries numerically by their ID field (hcp_id, prescriber_id, contact_id, invitee_id, or entry_id)
      const idField = data.length > 0
        ? (['hcp_id', 'prescriber_id', 'contact_id', 'invitee_id'].find(f => f in data[0]) || 'entry_id')
        : 'entry_id'

      const sorted = [...data].sort((a, b) => {
        const aVal = String(a[idField] ?? '')
        const bVal = String(b[idField] ?? '')
        // Extract numeric part for proper numeric sort (e.g. HCP001 → 1, HCP099 → 99)
        const aNum = parseInt(aVal.replace(/\D/g, ''), 10)
        const bNum = parseInt(bVal.replace(/\D/g, ''), 10)
        if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum
        return aVal.localeCompare(bVal)
      })

      setEntries(sorted)
    } catch (error) {
      console.error('Failed to fetch entries:', error)
      setToast({ message: 'Failed to load entries.', type: 'error' })
      setEntries([])
    } finally {
      setEntriesLoading(false)
    }
  }, [selectedSubdomain])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    setIsEditMode(false)
    setSelectedEntries(new Set())
    setEditedEntries({})
    await fetchEntries()
    setTimeout(() => setIsRefreshing(false), 500)
  }

  const handleToggleEntry = (entryId: number) => {
    setSelectedEntries(prev => {
      const newSet = new Set(prev)
      if (newSet.has(entryId)) newSet.delete(entryId)
      else newSet.add(entryId)
      return newSet
    })
  }

  const handleSelectAll = () => {
    if (selectedEntries.size === entries.length) setSelectedEntries(new Set())
    else setSelectedEntries(new Set(entries.map(e => e.entry_id)))
  }

  const handleDeleteSelected = () => {
    if (selectedEntries.size === 0) return
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    try {
      setIsDeleting(true)
      const tableName = getEntryTableName(selectedSubdomain!.subdomain_name)
      if (!tableName) return

      const userName = user?.fullName || user?.primaryEmailAddress?.emailAddress || 'Unknown'
      const deletePromises = Array.from(selectedEntries).map(entryId =>
        axiosClient.delete(`/api/${tableName}/${entryId}`, {
          headers: { 'X-User-Name': userName }
        })
      )

      await Promise.all(deletePromises)
      setToast({ message: `Deleted ${selectedEntries.size} entries successfully`, type: 'success' })
      setSelectedEntries(new Set())
      setIsEditMode(false)
      setShowDeleteConfirm(false)
      await fetchEntries()
    } catch (error) {
      console.error('Delete failed:', error)
      setToast({ message: 'Deletion failed. Try again.', type: 'error' })
    } finally {
      setIsDeleting(false)
    }
  }

  useEffect(() => {
    (async () => {
      if (!domainConfig) return
      try {
        setLoading(true)
        setIsEditMode(false)
        setSelectedEntries(new Set())
        const fetchedSubdomains = await getSubdomains(domainConfig.domainId)
        setSubdomains(fetchedSubdomains)
        if (fetchedSubdomains.length > 0) setSelectedSubdomain(fetchedSubdomains[0])
      } catch (error) {
        console.error('Subdomains fetch failed:', error)
      } finally {
        setLoading(false)
      }
    })()
  }, [decodedDomainKey, domainConfig])

  useEffect(() => {
    setIsEditMode(false)
    setSelectedEntries(new Set())
    setEditedEntries({})
    void fetchEntries()
  }, [fetchEntries])

  const handleSaveChanges = async () => {
    const changes = Object.entries(editedEntries)
    if (changes.length === 0) {
      setIsEditMode(false)
      return
    }
    try {
      setIsSaving(true)
      const tableName = getEntryTableName(selectedSubdomain!.subdomain_name)
      if (!tableName) return

      const promises = changes.map(([entryId, payload]) => {
        const { entry_id, version_id, created_at, ...updateData } = payload
        return axiosClient.put(`/api/${tableName}/${entryId}`, updateData)
      })
      await Promise.all(promises)
      setToast({ message: `Successfully updated ${changes.length} record(s)`, type: 'success' })
      setEditedEntries({})
      setIsEditMode(false)
      await fetchEntries()
    } catch (error) {
      console.error('Update failed:', error)
      setToast({ message: 'Update failed. Try again.', type: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B1121] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 animate-spin border-4 border-transparent border-t-white shadow-xl shadow-indigo-500/10"></div>
          <p className="text-slate-400 font-medium tracking-wide">Initializing analytics engine...</p>
        </div>
      </div>
    )
  }

  if (!domainConfig) {
    return (
      <div className="min-h-screen bg-[#0B1121] flex items-center justify-center px-4">
        <div className="text-center bg-[#111827] p-10 rounded-3xl border border-slate-800 shadow-2xl max-w-md w-full">
          <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-red-500/10 flex items-center justify-center text-red-500 border border-red-500/20">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">Access Denied</h3>
          <p className="text-slate-400 mb-8 leading-relaxed">The requested pharmaceutical domain profile could not be located in the secure database.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg hover:shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
          >
            Return to Command Center
          </button>
        </div>
      </div>
    )
  }

  const columns = entries.length > 0
    ? Object.keys(entries[0]).filter(key => key !== 'entry_id' && key !== 'version_id' && key !== 'created_at')
    : []

  return (
    <div className="min-h-screen bg-[#0B1121] text-slate-300">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[130px]"></div>
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[110px]"></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0B1121]/80 border-b border-slate-800/60 shadow-lg relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2.5 text-slate-400 hover:text-white font-semibold transition-all group px-4 py-2 rounded-xl border border-slate-800/60 bg-[#111827] hover:bg-slate-800"
              >
                <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Dashboard
              </button>

              <div className="h-6 w-px bg-slate-800/60 hidden sm:block" />

              <div className="px-5 py-2 bg-indigo-500/10 text-indigo-400 text-xs tracking-widest uppercase font-black rounded-xl border border-indigo-500/20 shadow-inner">
                {displayDomainName}
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-2.5 rounded-xl bg-[#111827] hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/60 transition-all duration-200 disabled:opacity-50"
                title="Synchronize dataset"
              >
                <svg className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              <div className="h-8 w-px bg-slate-800/60 hidden md:block mx-1" />

              <div className="flex items-center gap-3 bg-[#111827] px-3 py-1.5 rounded-2xl border border-slate-800/60">
                <span className={`px-2 py-0.5 text-[10px] font-black tracking-widest uppercase rounded-md ${user?.publicMetadata?.role === 'admin'
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                  : 'bg-slate-700 text-slate-400 border border-slate-600'
                  }`}>
                  {user?.publicMetadata?.role === 'admin' ? 'Admin' : 'Operator'}
                </span>
                <UserButton afterSignOutUrl="/" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 relative">
        <div className="mb-10 animate-slideUp">
          <div className="bg-[#111827] rounded-3xl p-8 border border-slate-800/60 shadow-2xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-indigo-500/10 transition-colors duration-700"></div>

            <div className="relative">
              <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 block ml-1">Analytical Core - Select Subdomain</label>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
                <div className="lg:col-span-2 relative">
                  <select
                    value={selectedSubdomain?.subdomain_id || ''}
                    onChange={(e) => {
                      const subdomain = subdomains.find(s => s.subdomain_id === Number(e.target.value))
                      setSelectedSubdomain(subdomain || null)
                    }}
                    className="w-full h-[60px] pl-5 pr-12 appearance-none rounded-2xl border border-slate-800/60 bg-[#0B1121] text-white text-xl font-bold focus:border-indigo-500 focus:bg-[#0B1121] outline-none transition-all cursor-pointer shadow-inner"
                    disabled={subdomains.length === 0}
                  >
                    {subdomains.length === 0 ? (
                      <option value="">No subdomains initialized</option>
                    ) : (
                      subdomains.map((subdomain) => (
                        <option key={subdomain.subdomain_id} value={subdomain.subdomain_id}>
                          {subdomain.subdomain_name}
                        </option>
                      ))
                    )}
                  </select>
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 bg-[#0B1121] p-3 rounded-2xl border border-slate-800/60 shadow-inner flex flex-col justify-center min-h-[60px]">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Records</div>
                    <div className="text-xl font-black text-white leading-none">
                      {entriesLoading ? '—' : entries.length}
                    </div>
                  </div>
                  <div className="flex-1 bg-[#0B1121] p-3 rounded-2xl border border-slate-800/60 shadow-inner flex flex-col justify-center min-h-[60px]">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Availability</div>
                    <div className="text-sm font-black text-emerald-500 leading-none flex items-center gap-1.5 uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Online
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {selectedSubdomain && (
          <div className="bg-[#111827] rounded-[32px] border border-slate-800/60 shadow-2xl overflow-hidden animate-slideUp" style={{ animationDelay: '100ms' }}>
            <div className="p-8 border-b border-slate-800/40 relative">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-600 to-purple-600 opacity-30"></div>
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-black text-white tracking-tight">{selectedSubdomain.subdomain_name}</h2>
                  <div className="flex items-center gap-3 mt-2">
                    <p className="text-sm text-slate-500 font-medium">Dataset explorer for real-world pharmaceutical logistics</p>
                    {isEditMode && selectedEntries.size > 0 && (
                      <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-xs font-black rounded-lg border border-indigo-500/20">
                        {selectedEntries.size} Selected
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  {isEditMode ? (
                    <>
                      <button
                        onClick={() => { setIsEditMode(false); setSelectedEntries(new Set()); setEditedEntries({}); }}
                        className="h-12 px-6 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl border border-slate-700 transition-all flex items-center justify-center"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleDeleteSelected}
                        disabled={selectedEntries.size === 0 || isDeleting || isSaving}
                        className="h-12 px-6 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-2xl border border-red-500/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isDeleting ? "..." : "Delete Selected"}
                      </button>
                      <button
                        onClick={handleSaveChanges}
                        disabled={Object.keys(editedEntries).length === 0 || isSaving || isDeleting}
                        className="h-12 px-6 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl shadow-lg shadow-emerald-500/10 transition-all disabled:opacity-50 flex items-center justify-center gap-2 min-w-[160px]"
                      >
                        {isSaving ? (
                          <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        ) : "Save Changes"}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setIsEditMode(true)}
                        className="h-12 px-6 bg-[#1D283A] hover:bg-slate-800 border border-slate-700/60 text-slate-300 font-bold rounded-2xl transition-all flex items-center justify-center gap-2 group/edit"
                      >
                        <svg className="w-5 h-5 text-slate-500 group-hover/edit:text-slate-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <InlineAddEntry
                        columns={columns}
                        tableName={getEntryTableName(selectedSubdomain.subdomain_name) || ''}
                        onEntryAdded={fetchEntries}
                        onAddingStateChange={setIsAddingEntry}
                        showAsButton={true}
                        subdomainName={selectedSubdomain.subdomain_name}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>

            {entriesLoading ? (
              <div className="p-24 text-center">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin"></div>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Accessing Data Cluster...</p>
              </div>
            ) : (
              <div className="relative">
                {entries.length === 0 ? (
                  <div className="p-24 text-center">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-[2rem] bg-slate-800/30 flex items-center justify-center text-slate-600 border border-slate-800/60">
                      <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Dataset Unpopulated</h3>
                    <p className="text-slate-500 max-w-sm mx-auto font-medium">No verified entries exist in this partition. Click "Add Entry" to begin population.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead className="bg-[#161F2E] border-b border-slate-800/60">
                        <tr>
                          {isEditMode && (
                            <th className="px-6 py-5 w-12 text-center border-b border-slate-800/60">
                              <div className="flex justify-center">
                                <input
                                  type="checkbox"
                                  checked={entries.length > 0 && selectedEntries.size === entries.length}
                                  onChange={handleSelectAll}
                                  className="w-5 h-5 accent-indigo-500 cursor-pointer rounded-lg"
                                />
                              </div>
                            </th>
                          )}
                          {columns.map((column) => (
                            <th key={column} className="px-8 py-5 text-left text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-slate-800/60 whitespace-nowrap">
                              {column.replace(/_/g, ' ')}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {entries.map((entry) => (
                          <tr key={entry.entry_id} className="hover:bg-indigo-500/[0.03] transition-colors group/row">
                            {isEditMode && (
                              <td className="px-6 py-5 w-12 border-b border-slate-800/10">
                                <div className="flex justify-center">
                                  <input
                                    type="checkbox"
                                    checked={selectedEntries.has(entry.entry_id)}
                                    onChange={() => handleToggleEntry(entry.entry_id)}
                                    className="w-5 h-5 accent-indigo-500 cursor-pointer rounded-lg"
                                  />
                                </div>
                              </td>
                            )}
                            {columns.map((column) => (
                              <td key={column} className="px-8 py-5 text-sm font-medium text-slate-300 group-hover/row:text-white border-b border-slate-800/10 whitespace-nowrap">
                                {isEditMode ? (
                                  <input
                                    type="text"
                                    className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white w-full max-w-[200px] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                    value={editedEntries[entry.entry_id]?.[column] !== undefined ? editedEntries[entry.entry_id][column] : (entry[column] || '')}
                                    onChange={(e) => {
                                      setEditedEntries(prev => ({
                                        ...prev,
                                        [entry.entry_id]: {
                                          ...(prev[entry.entry_id] || entry),
                                          [column]: e.target.value
                                        }
                                      }))
                                    }}
                                  />
                                ) : (
                                  entry[column] !== null && entry[column] !== undefined ? String(entry[column]) : <span className="text-slate-700 italic">null</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {isAddingEntry && selectedSubdomain && (
              <div className="p-8 bg-[#161F2E]/40 border-t border-slate-800/60">
                <InlineAddEntry
                  columns={columns}
                  tableName={getEntryTableName(selectedSubdomain.subdomain_name) || ''}
                  onEntryAdded={fetchEntries}
                  onAddingStateChange={setIsAddingEntry}
                  showAsButton={false}
                  subdomainName={selectedSubdomain.subdomain_name}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmModal
          isOpen={true}
          title="Security Protocol - Confirm Deletion"
          message={`Are you sure you want to permanently erase ${selectedEntries.size} verified record(s)? This will execute a recursive deletion in the master pharmaceutical cluster.`}
          confirmText="Execute Deletion"
          cancelText="Abort Operation"
          confirmColor="red"
          onConfirm={confirmDelete}
          onClose={() => setShowDeleteConfirm(false)}
          isLoading={isDeleting}
        />
      )}
    </div>
  )
}
