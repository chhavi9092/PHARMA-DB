import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserButton, useUser } from '@clerk/clerk-react';
import { getLists } from '../api/listApi';
import { DOMAIN_CONFIGS, type DomainKey } from '../constants/domains';
import type { ListSummary } from '../types';
import { LayoutGrid, Database, Package, Users, ChevronRight, History, ClipboardList, RefreshCw, LogOut } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [lists, setLists] = useState<ListSummary[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLists = useCallback(async () => {
    try {
      const res = await getLists();
      setLists(res);
    } catch (error) {
      console.error('Failed to fetch lists:', error);
    }
  }, []);

  useEffect(() => {
    void fetchLists();
  }, [fetchLists]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchLists();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const getDomainStats = (domainKey: DomainKey) => {
    const domainConfig = DOMAIN_CONFIGS.find(d => d.key === domainKey);
    if (!domainConfig) return { count: 0 };
    const domainLists = lists.filter((list: any) => list.subdomain?.domain_id === domainConfig.domainId);
    return { count: domainLists.length };
  };

  return (
    <div className="min-h-screen bg-[#0B1121] text-slate-100 font-sans">
      {/* Background Accents */}
      <div className="fixed inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px]"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 py-8">

        {/* Header Section */}
        <div className="flex items-center justify-between mb-12">
          <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg border border-white/10 flex items-center gap-3 px-6">
            <ClipboardList className="w-6 h-6 text-white" />
            <span className="text-2xl font-black tracking-tight text-white">Pharma DB</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/architecture')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 text-purple-300 hover:text-white hover:border-purple-500/60 transition-all font-black text-[10px] uppercase tracking-widest flex items-center gap-2"
            >
              <Database className="w-4 h-4" /> View Architecture
            </button>
            <button
              onClick={handleRefresh}
              className={`p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-white transition-all ${isRefreshing ? 'animate-spin' : ''}`}
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <div className="bg-slate-800/50 p-1.5 rounded-xl border border-slate-700/50 flex items-center gap-3 px-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{user?.fullName}</span>
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/10">
                <UserButton afterSignOutUrl="/" />
              </div>
            </div>
          </div>
        </div>

        {/* Title Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-black text-white tracking-tight mb-2">Pharmaceutical Lists</h1>
          <p className="text-slate-500 font-medium">Select a domain to view and manage lists</p>
        </div>

        {/* Highlight Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <HeaderStat label="Total Lists" value={lists.length} color="blue" />
          <HeaderStat label="Active Domains" value={DOMAIN_CONFIGS.length} color="indigo" />
          <HeaderStat label="Categories" value={DOMAIN_CONFIGS.length} color="teal" />
        </div>

        {/* Domain Section Title */}
        <div className="flex items-center gap-4 mb-10">
          <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] whitespace-nowrap">Initialized Data Domains</h2>
          <div className="h-px w-full bg-slate-800/60"></div>
        </div>

        {/* Domain Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {DOMAIN_CONFIGS.map((domain, index) => {
            const stats = getDomainStats(domain.key);
            const isCustomer = domain.key === 'Customer/HCP';

            return (
              <div
                key={domain.key}
                className="bg-white/5 border border-white/5 rounded-[2.5rem] p-10 hover:border-indigo-500/30 transition-all duration-500 group shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-indigo-500/10 transition-all"></div>

                <div className="flex items-start justify-between relative z-10">
                  <div className={`p-6 rounded-3xl ${isCustomer ? 'bg-blue-600/10 text-blue-500' : 'bg-purple-600/10 text-purple-500'} border border-white/5 mb-8 shadow-inner group-hover:scale-105 transition-transform duration-500`}>
                    {isCustomer ? <Users className="w-10 h-10" /> : <Package className="w-10 h-10" />}
                  </div>
                  <button
                    onClick={() => navigate(`/domain/${encodeURIComponent(domain.key)}`)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 rounded-2xl text-white font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all active:scale-95"
                  >
                    View Lists <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="relative z-10 mb-8">
                  <h3 className="text-3xl font-black text-white tracking-tight mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-500 transition-all">{domain.displayName} Lists</h3>
                  <div className="space-y-3">
                    {domain.listTypes.slice(0, 2).map((type, i) => (
                      <div key={i} className="flex items-center gap-3 text-slate-400 group-hover:text-slate-200 transition-colors">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                        <span className="text-sm font-bold">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-8 border-t border-slate-800/60 relative z-10">
                  <QuickButton
                    label="Requests"
                    icon={<ClipboardList className="w-4 h-4" />}
                    color="purple"
                    onClick={() => navigate(`/domain/${encodeURIComponent(domain.key)}/requests`)}
                  />
                  <QuickButton
                    label="History"
                    icon={<History className="w-4 h-4" />}
                    color="orange"
                    onClick={() => navigate(`/domain/${encodeURIComponent(domain.key)}/history`)}
                  />
                  <QuickButton
                    label="Work Attribution"
                    icon={<Database className="w-4 h-4" />}
                    color="blue"
                    onClick={() => navigate(`/domain/${encodeURIComponent(domain.key)}/versions`)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const HeaderStat = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div className="bg-white/5 border border-white/5 p-8 rounded-[2rem] relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/10 rounded-full blur-2xl -mr-10 -mt-10`}></div>
    <div className="relative z-10">
      <div className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{label}</div>
      <div className="text-4xl font-black text-white">{value}</div>
    </div>
  </div>
);

const QuickButton = ({ label, icon, color, onClick }: { label: string, icon: any, color: string, onClick: () => void }) => {
  const colorMap: Record<string, string> = {
    purple: 'hover:bg-purple-500/10 hover:text-purple-400 hover:border-purple-500/30 border-purple-500/10 text-slate-500 bg-white/5',
    orange: 'hover:bg-orange-500/10 hover:text-orange-400 hover:border-orange-500/30 border-orange-500/10 text-slate-500 bg-white/5',
    blue: 'hover:bg-blue-500/10 hover:text-blue-400 hover:border-blue-500/30 border-blue-500/10 text-slate-500 bg-white/5'
  };

  return (
    <button
      onClick={onClick}
      className={`px-4 py-2.5 rounded-xl border font-black text-[10px] uppercase tracking-wider flex items-center gap-2 transition-all duration-300 ${colorMap[color] || ''}`}
    >
      <div className="p-1 rounded bg-black/20">{icon}</div>
      {label}
    </button>
  );
};

export default Dashboard;
