import React from 'react'
import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  confirmColor?: 'red' | 'blue' | 'green'
  onConfirm: () => void
  onClose: () => void
  isLoading?: boolean
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmColor = 'red',
  onConfirm,
  onClose,
  isLoading = false
}: ConfirmModalProps) {
  if (!isOpen) return null

  const colorStyles = {
    red: 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20',
    blue: 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/20',
    green: 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
  }

  const iconMap = {
    red: <AlertTriangle className="w-8 h-8 text-rose-400" />,
    blue: <Info className="w-8 h-8 text-indigo-400" />,
    green: <CheckCircle2 className="w-8 h-8 text-emerald-400" />
  }

  const auraStyles = {
    red: 'bg-rose-500/10 border-rose-500/20',
    blue: 'bg-indigo-500/10 border-indigo-500/20',
    green: 'bg-emerald-500/10 border-emerald-500/20'
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0B1121]/80 backdrop-blur-md animate-fadeIn">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 ${confirmColor === 'red' ? 'bg-rose-600' : 'bg-indigo-600'}`}></div>
      </div>

      <div className="bg-[#111827] rounded-[2.5rem] border border-slate-800/80 shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-md w-full relative z-10 overflow-hidden animate-scaleIn">
        {/* Visual Accent */}
        <div className={`h-1.5 w-full ${confirmColor === 'red' ? 'bg-rose-600' : confirmColor === 'blue' ? 'bg-indigo-600' : 'bg-emerald-600'}`}></div>

        {/* Header Section */}
        <div className="p-10 pb-4 text-center">
          <div className={`w-20 h-20 mx-auto rounded-3xl border ${auraStyles[confirmColor]} flex items-center justify-center mb-6 shadow-2xl`}>
            {iconMap[confirmColor]}
          </div>
          <h3 className="text-2xl font-black text-white tracking-tight leading-none mb-3">
            {title}
          </h3>
          <p className="text-slate-400 font-medium leading-relaxed px-2">
            {message}
          </p>
        </div>

        {/* Actions Section */}
        <div className="p-10 pt-6 flex flex-col sm:flex-row gap-4">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 h-16 bg-[#1D283A] hover:bg-slate-800 text-slate-300 font-bold rounded-[1.25rem] transition-all disabled:opacity-50 active:scale-95 border border-slate-800"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-[1.5] h-16 ${colorStyles[confirmColor]} text-white font-black rounded-[1.25rem] shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 uppercase tracking-[0.1em] text-sm`}
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
