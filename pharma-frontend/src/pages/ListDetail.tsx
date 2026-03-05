import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getListDetail, deleteList } from '../api/listApi'
import Toast from '../components/Toast'
import ConfirmModal from '../components/ConfirmModal'
import { getDomainDisplayName, migrateDomainName } from '../constants/domains'
import { ArrowLeft, RefreshCw, Trash2, FileText, Tag } from 'lucide-react'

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
      setToast({ message: 'List deleted successfully.', type: 'success' })
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (error) {
      setIsDeleting(false)
      setToast({ message: 'Failed to delete list. Try again.', type: 'error' })
    }
  }

  if (!list) return (
    <div className="min-h-screen bg-[#0B1121] flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-t-2 border-blue-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 font-medium">Loading list details...</p>
      </div>
    </div>
  )

  const displayTitle = list.subdomain?.subdomain_name || list.request_purpose || 'List Details'
  const rawCategory = list.category || list.domain || 'General'
  const migratedCategory = migrateDomainName(rawCategory)
  const displayCategory = getDomainDisplayName(migratedCategory)
  const items: any[] = list.current_snapshot?.items || []

  // Auto-sort items by ID field numerically
  const sortedItems = [...items].sort((a, b) => {
    const idField = ['hcp_id', 'prescriber_id', 'contact_id', 'invitee_id', 'system_id', 'center_id', 'entry_id']
      .find(f => f in a) || 'entry_id'
    const aNum = parseInt(String(a[idField] ?? '').replace(/\D/g, ''), 10)
    const bNum = parseInt(String(b[idField] ?? '').replace(/\D/g, ''), 10)
    if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum
    return String(a[idField] ?? '').localeCompare(String(b[idField] ?? ''))
  })

  const tableColumns = sortedItems.length > 0
    ? Object.keys(sortedItems[0]).filter(key => !['entry_id', 'version_id', 'created_at'].includes(key))
    : []

  const formatHeader = (key: string) =>
    key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">

      {/* Top Nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-900 font-semibold text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border"
              style={{ background: '#EEF2FF', color: '#4F46E5', borderColor: '#C7D2FE' }}>
              {displayCategory}
            </span>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-40"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold text-sm transition-colors shadow-sm"
            >
              <Trash2 className="w-4 h-4" />
              Delete List
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* Title + Purpose */}
        <div className="mb-8">
          <p className="text-sm text-indigo-600 font-semibold mb-1 flex items-center gap-1.5">
            <FileText className="w-4 h-4" />
            {list.requester_name || 'Requester'}
          </p>
          <h1 className="text-4xl font-black text-gray-900 mb-2">{displayTitle}</h1>
          <p className="text-gray-500 text-sm">{sortedItems.length} item{sortedItems.length !== 1 ? 's' : ''} in this pharmaceutical list</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-8 max-w-sm">
          <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Total Items</div>
              <div className="text-2xl font-black text-gray-900">{sortedItems.length}</div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Category</div>
              <div className="text-base font-black text-gray-900">{displayCategory}</div>
            </div>
          </div>
        </div>

        {/* HCP Table */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800">List Items</h2>
          </div>

          {sortedItems.length === 0 ? (
            <div className="py-24 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-bold text-gray-700 mb-1">No Items Yet</h3>
              <p className="text-gray-400 text-sm max-w-xs">
                This list has no entries. Use the chatbot or Add Record button to add entries.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    {tableColumns.map(col => (
                      <th
                        key={col}
                        className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200"
                      >
                        {formatHeader(col)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedItems.map((item: any, idx: number) => (
                    <tr
                      key={idx}
                      className={`border-b border-gray-100 hover:bg-indigo-50/40 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                    >
                      {tableColumns.map(col => (
                        <td key={col} className="px-6 py-4 whitespace-nowrap">
                          {col.toLowerCase().includes('id') && !col.includes('version') ? (
                            <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-xs uppercase">
                              {item[col] ?? '—'}
                            </span>
                          ) : item[col] !== null && item[col] !== undefined && item[col] !== '' ? (
                            <span className="text-gray-800 font-medium">{String(item[col])}</span>
                          ) : (
                            <span className="text-gray-300 italic text-xs">—</span>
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
      </main>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteList}
        isLoading={isDeleting}
        title="Delete List?"
        message={`Are you sure you want to delete "${displayTitle}"? This action cannot be undone.`}
        confirmText="Delete List"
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
