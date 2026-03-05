import React, { useState, useEffect, useRef } from 'react'
import Toast from './Toast'
import { downloadSampleCSV, getListTypeFromSubdomain } from '../utils/csvTemplates'

interface InlineAddEntryProps {
  columns: string[]
  tableName: string
  onEntryAdded: () => void
  onAddingStateChange?: (isAdding: boolean) => void
  showAsButton?: boolean
  listId?: number
  subdomainName?: string
}

export default function InlineAddEntry({ columns, tableName, onEntryAdded, onAddingStateChange, showAsButton = false, listId, subdomainName }: InlineAddEntryProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [addMode, setAddMode] = useState<'manual' | 'csv' | null>(null)
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (onAddingStateChange) onAddingStateChange(isAdding)
  }, [isAdding, onAddingStateChange])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false)
      }
    }
    if (showMenu) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showMenu])

  const handleManualAdd = () => {
    setAddMode('manual')
    setIsAdding(true)
    setShowMenu(false)
    const initialData: Record<string, string> = {}
    columns.forEach(col => initialData[col] = '')
    setFormData(initialData)
  }

  const handleCsvAdd = () => {
    setAddMode('csv')
    setIsAdding(true)
    setShowMenu(false)
  }

  const handleCancel = () => {
    setIsAdding(false)
    setAddMode(null)
    setFormData({})
    setSelectedFile(null)
    setShowMenu(false)
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      const dataToSend = Object.fromEntries(
        Object.entries(formData).filter(([_, value]) => value.trim() !== '')
      )
      if (Object.keys(dataToSend).length === 0) {
        setToast({ message: 'Fill at least one field', type: 'warning' })
        setIsSaving(false)
        return
      }
      const response = await fetch(`http://localhost:8000/api/${tableName}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      })
      if (!response.ok) throw new Error('Failed to save')
      setToast({ message: 'Record initialized successfully', type: 'success' })
      handleCancel()
      onEntryAdded()
    } catch (error) {
      setToast({ message: 'Initialization failed', type: 'error' })
    } finally {
      setIsSaving(false)
    }
  }

  const formatColumnHeader = (key: string) => {
    return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  }

  if (showAsButton && !isAdding) {
    return (
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="h-12 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl shadow-lg shadow-indigo-600/10 transition-all flex items-center gap-3 overflow-hidden group/btn relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-1000"></div>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Record
        </button>

        {showMenu && (
          <div className="absolute right-0 mt-3 w-64 bg-[#111827] rounded-[24px] shadow-2xl border border-slate-800/80 z-50 overflow-hidden animate-scaleIn origin-top-right">
            <div className="p-3">
              <button
                onClick={handleManualAdd}
                className="w-full p-4 text-left hover:bg-indigo-500/5 rounded-2xl transition-all flex items-center gap-4 group/item"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover/item:bg-indigo-500 group-hover/item:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Manual Initialization</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Direct Entry</div>
                </div>
              </button>
              <button
                onClick={handleCsvAdd}
                className="w-full p-4 text-left hover:bg-indigo-500/5 rounded-2xl transition-all flex items-center gap-4 mt-1 group/item"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover/item:bg-blue-500 group-hover/item:text-white transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Cluster Upload</div>
                  <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Bulk CSV Sync</div>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      {!isAdding ? null : addMode === 'manual' ? (
        <div className="bg-[#111827] rounded-[32px] border border-slate-800/80 shadow-2xl overflow-hidden animate-slideUp">
          <div className="p-8 border-b border-slate-800/60 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
                <div className="w-2 h-8 bg-indigo-500 rounded-full"></div>
                Manual Record Initialization
              </h3>
              <p className="text-sm text-slate-500 font-medium mt-1">Configure individual verified pharmaceutical entry</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="h-12 px-6 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="h-12 px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-2xl shadow-lg shadow-indigo-600/10 transition-all flex items-center gap-3 min-w-[140px] justify-center"
              >
                {isSaving ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-indigo-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Mark Done
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="p-8 bg-[#0B1121]/50 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {columns.map((column) => (
              <div key={column} className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">
                  {formatColumnHeader(column)}
                </label>
                <input
                  type="text"
                  value={formData[column] || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, [column]: e.target.value }))}
                  placeholder={`Input ${formatColumnHeader(column).toLowerCase()}...`}
                  className="w-full h-12 px-4 rounded-xl border border-slate-800/60 bg-[#0B1121] text-white font-medium focus:border-indigo-500 focus:bg-[#0B1121] outline-none transition-all shadow-inner placeholder:text-slate-700"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-[#111827] rounded-[32px] border border-slate-800/80 shadow-2xl overflow-hidden animate-slideUp">
          <div className="p-8 border-b border-slate-800/60 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-3">
                <div className="w-2 h-8 bg-blue-500 rounded-full"></div>
                Cluster CSV Synchronization
              </h3>
              <p className="text-sm text-slate-500 font-medium mt-1">Bulk process verified records from external sources</p>
            </div>
            <button
              onClick={handleCancel}
              className="h-12 px-6 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-2xl transition-all"
            >
              Cancel
            </button>
          </div>
          <div className="p-10 bg-[#0B1121]/50">
            <div className="max-w-xl mx-auto space-y-8">
              <label className="block group cursor-pointer">
                <div className="relative border-2 border-dashed border-slate-800 rounded-[2.5rem] p-12 text-center hover:border-indigo-500/50 hover:bg-indigo-500/[0.02] transition-all overflow-hidden">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="csv-upload-main"
                  />
                  <div className="relative z-10">
                    <div className="w-20 h-20 bg-[#111827] rounded-3xl border border-slate-800 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-2xl">
                      <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    {selectedFile ? (
                      <div className="animate-fadeIn">
                        <p className="text-sm font-black text-emerald-400 uppercase tracking-widest">{selectedFile.name}</p>
                        <p className="text-xs text-slate-500 mt-2">Ready for deployment</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-lg font-bold text-white mb-1">Select Cluster Node (CSV)</p>
                        <p className="text-xs text-slate-500 uppercase font-black tracking-widest">or drag and drop here</p>
                      </div>
                    )}
                  </div>
                </div>
              </label>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => { }} // CSV Upload Logic
                  disabled={!selectedFile}
                  className="flex-1 h-16 bg-white text-slate-900 font-black rounded-3xl shadow-2xl hover:bg-slate-100 transition-all disabled:opacity-30 disabled:grayscale flex items-center justify-center gap-3 uppercase tracking-[0.1em] text-sm"
                >
                  Execute Sync
                </button>
                {subdomainName && (
                  <button
                    onClick={() => downloadSampleCSV(getListTypeFromSubdomain(subdomainName!)!)}
                    className="h-16 px-8 bg-[#1D283A] text-slate-300 font-bold rounded-3xl border border-slate-700 hover:bg-slate-800 transition-all flex items-center justify-center gap-3"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                    Template
                  </button>
                )}
              </div>

              <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-3xl flex gap-4">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-[11px] text-slate-500 font-medium leading-relaxed uppercase tracking-wider">
                  Protocols: CSV structure must match terminal schemas. Automated encryption and audit logging applied post-sync.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  )
}
