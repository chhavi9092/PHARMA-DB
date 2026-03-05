import { ChangeEvent, FormEvent, useState } from 'react';
import { getDomainKeys, getListTypesForDomain, DomainKey } from '../constants/domains';
import { X, ClipboardList, Target, Calendar, BarChart2 } from 'lucide-react';

interface NewListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (
    title: string,
    domain: string,
    meta: { requesterName: string; purpose: string; criteria: string; priority: string; dueDate: string }
  ) => Promise<void> | void;
}

const domains = getDomainKeys();

const NewListModal = ({ isOpen, onClose, onSubmit }: NewListModalProps) => {
  const [selectedDomain, setSelectedDomain] = useState<DomainKey>(domains[0]);
  const [selectedListType, setSelectedListType] = useState<string>('');
  const [requesterName, setRequesterName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [criteria, setCriteria] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [dueDate, setDueDate] = useState('');

  const handleDomainChange = (domain: DomainKey) => {
    setSelectedDomain(domain);
    const listTypes = getListTypesForDomain(domain);
    setSelectedListType(listTypes[0] || '');
  };

  if (!selectedListType && selectedDomain) {
    const listTypes = getListTypesForDomain(selectedDomain);
    if (listTypes.length > 0) setSelectedListType(listTypes[0]);
  }

  if (!isOpen) return null;

  const resetForm = () => {
    setSelectedDomain(domains[0]);
    setSelectedListType(getListTypesForDomain(domains[0])[0] || '');
    setRequesterName('');
    setPurpose('');
    setCriteria('');
    setPriority('Medium');
    setDueDate('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedListType.trim() || !requesterName.trim() || !purpose.trim()) return;
    await onSubmit(selectedListType.trim(), selectedDomain, { requesterName, purpose, criteria, priority, dueDate });
    resetForm();
  };

  const handleClose = () => { resetForm(); onClose(); };

  const priorityColors: Record<string, string> = {
    Low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    High: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0B1121]/80 backdrop-blur-md animate-fadeIn">
      <div className="absolute inset-0" onClick={handleClose} />

      <div className="relative bg-[#111827] border border-slate-800/80 rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] max-w-2xl w-full max-h-[90vh] overflow-hidden animate-scaleIn flex flex-col">
        {/* Header Section */}
        <div className="p-10 pb-6 border-b border-white/[0.05] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-indigo-500/10 rounded-3xl flex items-center justify-center text-indigo-400 border border-indigo-500/20 shadow-inner">
              <ClipboardList className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight leading-none mb-1.5 uppercase tracking-widest text-sm">Protocol Configuration</h2>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">New Neural List Initialization</p>
              </div>
            </div>
          </div>
          <button onClick={handleClose} className="w-12 h-12 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.05] flex items-center justify-center text-slate-400 transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Area */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="space-y-8">
            {/* Domain Selector */}
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Domain Target</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {domains.map((domain) => (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => handleDomainChange(domain)}
                    className={`h-14 px-4 rounded-2xl font-black text-[10px] tracking-widest uppercase transition-all border ${selectedDomain === domain
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                        : 'bg-white/[0.02] text-slate-500 border-white/[0.05] hover:bg-white/[0.05]'
                      }`}
                  >
                    {domain}
                  </button>
                ))}
              </div>
            </div>

            {/* Field Group 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                  <Target className="w-3.5 h-3.5" /> List Specification
                </label>
                <div className="relative group">
                  <select
                    value={selectedListType}
                    onChange={(e) => setSelectedListType(e.target.value)}
                    required
                    className="w-full h-14 px-5 rounded-2xl bg-[#0B1121] border border-slate-800 text-white font-bold text-sm focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                  >
                    {getListTypesForDomain(selectedDomain).map((lt) => <option key={lt} value={lt}>{lt}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Authored By</label>
                <input
                  type="text"
                  value={requesterName}
                  onChange={e => setRequesterName(e.target.value)}
                  required
                  placeholder="Operator name..."
                  className="w-full h-14 px-5 rounded-2xl bg-[#0B1121] border border-slate-800 text-white font-bold text-sm focus:border-indigo-500 transition-all placeholder:text-slate-700"
                />
              </div>
            </div>

            {/* Detailed Metadata Area - High quality inputs */}
            <div className="space-y-8 p-8 bg-white/[0.02] border border-white/[0.03] rounded-[2rem]">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Request Rationale</label>
                <textarea
                  value={purpose}
                  onChange={e => setPurpose(e.target.value)}
                  required
                  placeholder="Define the strategic objective for this configuration..."
                  rows={3}
                  className="w-full p-6 rounded-2xl bg-[#0B1121] border border-slate-800 text-white font-medium text-sm focus:border-indigo-500 transition-all resize-none placeholder:text-slate-700"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Filtering Parameters (Criteria)</label>
                <textarea
                  value={criteria}
                  onChange={e => setCriteria(e.target.value)}
                  placeholder="Input specific targeting criteria (e.g. Rx/Month > 500)..."
                  rows={2}
                  className="w-full p-6 rounded-2xl bg-[#0B1121] border border-slate-800 text-white font-medium text-sm focus:border-indigo-500 transition-all resize-none placeholder:text-slate-700"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                    <BarChart2 className="w-3.5 h-3.5" /> Priority
                  </label>
                  <div className="flex gap-2">
                    {(['Low', 'Medium', 'High'] as const).map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={`flex-1 h-12 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${priority === p ? priorityColors[p] : 'bg-[#0B1121] text-slate-600 border-slate-800 hover:border-slate-700'
                          }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" /> Deployment Deadline
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl border border-slate-800 bg-[#0B1121] text-white font-bold text-xs uppercase tracking-widest focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Action Footer */}
        <div className="p-10 bg-[#0B1121]/50 border-t border-white/[0.05] flex gap-4 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 h-16 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-3xl transition-all uppercase tracking-widest text-xs"
          >
            Abort
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={!selectedListType.trim() || !requesterName.trim() || !purpose.trim()}
            className="flex-[1.5] h-16 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-3xl shadow-2xl shadow-indigo-600/20 disabled:opacity-30 transition-all uppercase tracking-[0.2em] text-sm"
          >
            Initialize Protocol
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewListModal;
