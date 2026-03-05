import React, { useState } from 'react'
import { MessageSquare, Send, ChevronLeft, ChevronRight, Sparkles, User } from 'lucide-react'
import { useListBotChat } from '../hooks/useListBotChat'

const DOMAINS = ['Customer/HCP', 'Account/Institutional', 'Marketing Campaign', 'Data/Analytics']

export default function SidebarListBot() {
  const [open, setOpen] = useState(true)
  const [domain, setDomain] = useState('')
  const [input, setInput] = useState('')
  const { messages, sendMessage, clearMessages, loading } = useListBotChat()

  const handleDomainChange = (newDomain: string) => {
    setDomain(newDomain)
    clearMessages()
  }

  const handleSend = async () => {
    if (!domain || !input.trim()) return
    await sendMessage(domain, input)
    setInput('')
  }

  return (
    <div className={`h-full flex flex-col bg-[#0B1121] transition-all duration-500 ease-in-out relative overflow-hidden ${open ? 'w-[450px]' : 'w-[80px]'}`}>

      {/* Header */}
      <div className="p-6 border-b border-slate-800/60 bg-[#111827]/30 flex items-center justify-between">
        {open ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg border border-white/10">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white tracking-tight uppercase">Pharma DB</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mt-1">Quantum Analytics Node</p>
            </div>
          </div>
        ) : (
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center mx-auto shadow-lg hover:scale-110 transition-transform cursor-pointer" onClick={() => setOpen(true)}>
            <Sparkles className="w-6 h-6 text-white" />
          </div>
        )}
        <button onClick={() => setOpen(!open)} className="text-slate-500 hover:text-white transition-colors">
          {open ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <>
          {/* Domain Selector Section */}
          <div className="p-8 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Data Domain</label>
            </div>
            <div className="relative">
              <select
                value={domain}
                onChange={(e) => handleDomainChange(e.target.value)}
                className="w-full h-14 pl-6 pr-12 appearance-none rounded-2xl border border-slate-800 bg-[#111827] text-white font-bold
                           focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all cursor-pointer shadow-inner"
              >
                <option value="">Select Domain...</option>
                {DOMAINS.map(d => <option key={d} value={d} className="bg-[#111827]">{d}</option>)}
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                <ChevronRight className="w-5 h-5 text-slate-500 rotate-90" />
              </div>
            </div>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto px-8 py-4 space-y-8 custom-scrollbar">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center opacity-20 py-20">
                <MessageSquare className="w-16 h-16 text-slate-500 mb-4" />
                <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Neural Link Offline</p>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={`flex items-start gap-4 ${m.role === 'assistant' ? '' : 'flex-row-reverse'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border 
                               ${m.role === 'assistant' ? 'bg-blue-600/10 border-blue-600/20 text-blue-500' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                    {m.role === 'assistant' ? <Sparkles className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className={`flex-1 ${m.role === 'assistant' ? 'max-w-[85%]' : 'max-w-[85%] text-right'}`}>
                    <div className={`inline-block p-4 rounded-2xl shadow-xl leading-relaxed text-sm font-medium
                                 ${m.role === 'assistant' ? 'bg-white/5 border border-white/5 text-slate-300' : 'bg-blue-600 text-white shadow-blue-900/40'}`}>
                      {m.content}
                    </div>
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-500 flex items-center justify-center border border-blue-600/30 animate-pulse">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl text-xs font-black text-slate-500 uppercase tracking-widest animate-pulse">
                  Analyzing Datasets...
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-8">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2rem] blur opacity-10 group-focus-within:opacity-30 transition-opacity"></div>
              <div className="relative flex items-center bg-[#111827] rounded-[2rem] border border-slate-800/80 p-1.5 shadow-2xl">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  disabled={!domain}
                  className="flex-1 px-6 py-4 bg-transparent border-none focus:outline-none text-white placeholder:text-slate-600 font-bold text-sm"
                  placeholder="Ask anything..."
                />
                <button
                  onClick={handleSend}
                  disabled={!domain || !input.trim() || loading}
                  className="w-12 h-12 rounded-[1.4rem] bg-blue-600 text-white disabled:opacity-20 disabled:grayscale transition-all flex items-center justify-center shadow-lg active:scale-95"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
