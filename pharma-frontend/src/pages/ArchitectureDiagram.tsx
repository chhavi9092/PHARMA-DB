import React from 'react';
import { Database, Layers, GitCommit, Search, Server, Cpu, Activity, ShieldCheck, ChevronRight, MessageSquare, DatabaseZap, Lock, Plus, Edit2, Trash2 } from 'lucide-react';

export default function ArchitectureDiagram() {
    return (
        <div className="min-h-screen bg-[#0B1121] text-slate-200 p-8 font-sans selection:bg-indigo-500/30 overflow-x-auto">
            <div className="max-w-[1400px] mx-auto min-w-[1200px]">
                {/* Header */}
                <div className="mb-12 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                            <DatabaseZap className="w-8 h-8 text-indigo-500" />
                            PharmaDB Architecture
                        </h1>
                        <p className="text-slate-400 mt-2 font-medium ml-11">
                            Data models, version control, and system capabilities mapping.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8 relative">

                    {/* LEFT COLUMN: Org Structure & Version Control & Capabilities */}
                    <div className="col-span-4 flex flex-col gap-8 relative">

                        {/* 1. Organizational Structure */}
                        <div className="bg-[#111827] border border-blue-500/30 rounded-2xl p-6 relative shadow-[0_0_30px_rgba(59,130,246,0.1)] group hover:border-blue-500/60 transition-colors">
                            <h2 className="text-blue-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                <Layers className="w-4 h-4" /> Organizational Structure
                            </h2>

                            <div className="flex items-center gap-4">
                                <TableCard
                                    name="domains"
                                    fields={[{ name: 'domain_id', isPk: true }, { name: 'domain_name' }]}
                                    color="blue"
                                />
                                <div className="text-blue-500/50">
                                    <ChevronRight className="w-6 h-6" />
                                </div>
                                <TableCard
                                    name="subdomains"
                                    fields={[{ name: 'subdomain_id', isPk: true }, { name: 'domain_id', isFk: true }]}
                                    color="blue"
                                />
                            </div>
                            <p className="text-xs text-slate-500 mt-5 font-medium italic text-center">
                                Customer/HCP, Account, Marketing, etc.
                            </p>

                            {/* Connector to Request Layer */}
                            <div className="absolute -bottom-8 left-1/2 w-0.5 h-8 bg-gradient-to-b from-blue-500/50 to-amber-500/50"></div>
                            <div className="absolute -bottom-8 left-[calc(50%-4px)] w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-amber-500/80"></div>
                        </div>

                        {/* 2. Request & Version Control */}
                        <div className="bg-[#111827] border border-amber-500/30 rounded-2xl p-6 relative shadow-[0_0_30px_rgba(245,158,11,0.1)] group hover:border-amber-500/60 transition-colors">
                            <h2 className="text-amber-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                <GitCommit className="w-4 h-4" /> Request & Version Control
                            </h2>

                            <div className="flex items-start gap-4 mb-6">
                                <TableCard
                                    name="list_requests"
                                    fields={[
                                        { name: 'request_id', isPk: true },
                                        { name: 'subdomain_id', isFk: true },
                                        { name: 'requester_name' },
                                        { name: 'request_purpose' },
                                        { name: 'status' }
                                    ]}
                                    color="amber"
                                />
                                <div className="text-amber-500/50 mt-8">
                                    <ChevronRight className="w-6 h-6" />
                                </div>
                                <TableCard
                                    name="list_versions"
                                    fields={[
                                        { name: 'version_id', isPk: true },
                                        { name: 'request_id', isFk: true },
                                        { name: 'version_number' },
                                        { name: 'change_rationale' },
                                        { name: 'is_current' }
                                    ]}
                                    color="amber"
                                />
                            </div>

                            <div className="flex justify-center">
                                <TableCard
                                    name="work_logs"
                                    fields={[
                                        { name: 'log_id', isPk: true },
                                        { name: 'request_id', isFk: true },
                                        { name: 'version_id', isFk: true },
                                        { name: 'worker_name' },
                                        { name: 'activity_description' },
                                        { name: 'decisions_made' },
                                        { name: 'activity_date' }
                                    ]}
                                    color="amber"
                                    fullWidth
                                />
                            </div>

                            {/* Connector to List Entries */}
                            <div className="absolute top-1/2 -right-8 w-8 h-0.5 bg-gradient-to-r from-amber-500/50 to-emerald-500/50"></div>
                            <div className="absolute top-[calc(50%-4px)] -right-8 w-0 h-0 border-t-[5px] border-b-[5px] border-l-[6px] border-t-transparent border-b-transparent border-l-emerald-500/80"></div>

                            {/* Connector to Identity/System layer */}
                            <div className="absolute -bottom-8 left-1/2 w-0.5 h-8 bg-gradient-to-b from-amber-500/50 block border-dashed border-l-2 border-transparent" style={{ borderImage: 'linear-gradient(to bottom, rgba(245,158,11,0.5), rgba(6,182,212,0.5)) 1' }}></div>
                        </div>

                        {/* 0. Identity & Access Management */}
                        <div className="bg-[#111827] border border-cyan-500/30 rounded-2xl p-6 relative shadow-[0_0_30px_rgba(6,182,212,0.1)] group hover:border-cyan-500/60 transition-colors">
                            <h2 className="text-cyan-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                <Lock className="w-4 h-4" /> Identity & Access Management
                            </h2>
                            <div className="space-y-4">
                                <CapabilityItem title="Clerk Authentication" desc="Secure user sign-up, sign-in, and session management." customColor="cyan" />
                                <CapabilityItem title="Role-Based Access" desc="RBAC for precise permission boundaries within domains." customColor="cyan" />
                                <CapabilityItem title="API Security" desc="JWT verification for all internal database reads/writes." customColor="cyan" />
                            </div>

                            {/* Connector to System Capabilities */}
                            <div className="absolute -bottom-8 left-1/2 w-0.5 h-8 bg-gradient-to-b from-cyan-500/50 block border-dashed border-l-2 border-transparent" style={{ borderImage: 'linear-gradient(to bottom, rgba(6,182,212,0.5), rgba(168,85,247,0.5)) 1' }}></div>
                        </div>

                        {/* 3. System Capabilities */}
                        <div className="bg-[#111827] border border-purple-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(168,85,247,0.1)] group hover:border-purple-500/60 transition-colors mt-2">
                            <h2 className="text-purple-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                <Server className="w-4 h-4" /> System Capabilities
                            </h2>

                            <div className="space-y-4">
                                <CapabilityItem title="Request Context" desc="Who, when, why captured. Purpose & requirements tracked." />
                                <CapabilityItem title="Evolution History" desc="Version-controlled changes. Rationale for each modification." />
                                <CapabilityItem title="Current State" desc="is_current flag identifies latest. Compare versions over time." />
                                <CapabilityItem title="Work Attribution" desc="Activity logs with timestamps. Decision documentation." />
                                <CapabilityItem title="Conversational Access" desc="Vector embeddings for semantic search." />
                            </div>
                        </div>

                    </div>

                    {/* RIGHT COLUMN: List Type Entries & NL Search */}
                    <div className="col-span-8 flex flex-col gap-8">

                        {/* 4. List Type Entries */}
                        <div className="bg-[#111827] border border-emerald-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(16,185,129,0.1)] group hover:border-emerald-500/60 transition-colors flex-1 flex flex-col">
                            <h2 className="text-emerald-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                <Database className="w-4 h-4" /> List Type Entries (All reference version_id)
                            </h2>

                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 flex-1">
                                <ListEntryCard
                                    name="target_list_entries"
                                    details="version_id (FK), hcp_id, hcp_name, specialty, territory, tier (A/B/C/D)"
                                    desc="Prioritized HCP Lists"
                                />
                                <ListEntryCard
                                    name="call_list_entries"
                                    details="version_id (FK), hcp_id, call_date, sales_rep, status"
                                    desc="Daily/Weekly Call Plans"
                                />
                                <ListEntryCard
                                    name="high_value_prescriber..."
                                    details="version_id (FK), hcp_id, specialty, total_prescriptions, revenue, value_tier"
                                    desc="Top Prescribers"
                                />
                                <ListEntryCard
                                    name="competitor_target..."
                                    details="version_id (FK), hcp_id, competitor_prod, conversion_potential, assigned_rep"
                                    desc="Conversion Opportunities"
                                />
                                <ListEntryCard
                                    name="formulary_decision..."
                                    details="version_id (FK), contact_id, organization, email, influence_level"
                                    desc="Formulary Stakeholders"
                                />
                                <ListEntryCard
                                    name="idn_health_system..."
                                    details="version_id (FK), system_id, system_name, contact_name, importance (Tier 1/2/3)"
                                    desc="Health System Contacts"
                                />
                                <ListEntryCard
                                    name="event_invitation..."
                                    details="version_id (FK), event_name, event_date, invitee_id, email, status"
                                    desc="Event Invitation Lists"
                                />
                                <ListEntryCard
                                    name="digital_engagement..."
                                    details="version_id (FK), contact_id, email, specialty, opt_in"
                                    desc="Digital Campaign Lists"
                                />

                                {/* Connector down to NL layer */}
                                <div className="col-span-1 lg:col-span-3 h-8 relative mt-2">
                                    <div className="absolute top-0 right-[25%] w-0.5 h-full bg-gradient-to-b from-emerald-500/30 to-rose-500/50"></div>
                                    <div className="absolute bottom-0 right-[calc(25%-4px)] w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-rose-500/80"></div>
                                </div>
                            </div>
                        </div>

                        {/* 5. Conversational Access Layer */}
                        <div className="bg-[#111827] border border-rose-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(225,29,72,0.1)] group hover:border-rose-500/60 transition-colors">
                            <h2 className="text-rose-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                <MessageSquare className="w-4 h-4" /> Conversational Access Layer (Embeddings for NL Search)
                            </h2>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-[#0B1121] border border-white/5 rounded-xl p-5 shadow-inner">
                                    <h3 className="text-white font-bold text-center mb-4">list_embeddings_v3</h3>
                                    <div className="text-center text-xs text-slate-400 font-medium space-y-2 leading-relaxed">
                                        <p>entity_type (request/version/entry)</p>
                                        <p>entity_id, version_id</p>
                                        <p>content (searchable text)</p>
                                        <p>embedding (vector)</p>
                                    </div>
                                    <p className="text-center text-xs text-rose-400/80 mt-4 italic font-bold">Enables semantic search across all entities</p>
                                </div>

                                <div className="bg-[#0B1121] border border-white/5 rounded-xl p-5 shadow-inner">
                                    <h3 className="text-white font-bold mb-4 flex items-center justify-center gap-2">
                                        <Search className="w-4 h-4 text-slate-500" /> Natural Language Queries
                                    </h3>
                                    <div className="space-y-3">
                                        <QueryChip text='"Show me all changes to the cardiology target list"' />
                                        <QueryChip text='"Who worked on the high-value prescriber list for Oncology?"' />
                                        <QueryChip text='"What was the rationale for removing Dr. Smith from tier A?"' />
                                        <QueryChip text='"How has our competitor targeting strategy evolved?"' />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 6. Agentic Operations (Chatbot CRUD) */}
                        <div className="bg-[#111827] border border-fuchsia-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(217,70,239,0.1)] group hover:border-fuchsia-500/60 transition-colors mb-8">
                            <h2 className="text-fuchsia-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                                <Cpu className="w-4 h-4" /> Agentic Operations (LangGraph & Gemini)
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-[#0B1121] border border-fuchsia-500/20 rounded-xl p-5 text-center flex flex-col items-center relative overflow-hidden group/card hover:border-emerald-500/40 transition-colors">
                                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(16,185,129,0.2)] group-hover/card:scale-110 transition-transform">
                                        <Plus className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-emerald-300 font-black text-xs mb-2 uppercase tracking-widest">Add Intent</h3>
                                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed">Extracts natural language entities from chat and dynamically parses them to insert rows into related list tables.</p>
                                </div>

                                <div className="bg-[#0B1121] border border-fuchsia-500/20 rounded-xl p-5 text-center flex flex-col items-center relative overflow-hidden group/card hover:border-blue-500/40 transition-colors">
                                    <div className="w-12 h-12 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(59,130,246,0.2)] group-hover/card:scale-110 transition-transform">
                                        <Edit2 className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-blue-300 font-black text-xs mb-2 uppercase tracking-widest">Update Intent</h3>
                                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed">Cross-references HCP IDs to modify columns, injecting changes directly into the `work_logs` attribution system.</p>
                                </div>

                                <div className="bg-[#0B1121] border border-fuchsia-500/20 rounded-xl p-5 text-center flex flex-col items-center relative overflow-hidden group/card hover:border-rose-500/40 transition-colors">
                                    <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-4 shadow-[0_0_15px_rgba(244,63,94,0.2)] group-hover/card:scale-110 transition-transform">
                                        <Trash2 className="w-5 h-5" />
                                    </div>
                                    <h3 className="text-rose-300 font-black text-xs mb-2 uppercase tracking-widest">Delete Intent</h3>
                                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed">Removes targeted entries while preserving full JSON representations inside the immutable `deleted_entries_log`.</p>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    )
}

// Subcomponents

const TableCard = ({ name, fields, color, fullWidth = false }: { name: string, fields: any[], color: 'blue' | 'amber', fullWidth?: boolean }) => {
    const colorMap = {
        blue: 'border-blue-500/20 bg-[#0B1121]',
        amber: 'border-amber-500/20 bg-[#0B1121]'
    };

    return (
        <div className={`border rounded-xl shadow-lg flex-1 ${fullWidth ? 'w-full' : 'min-w-0'} overflow-hidden ${colorMap[color]}`}>
            <div className={`py-2.5 px-3 border-b font-black text-center text-white tracking-wide text-xs ${color === 'amber' ? 'border-amber-500/20 bg-amber-500/5' : 'border-blue-500/20 bg-blue-500/5'}`}>
                {name}
            </div>
            <div className="p-3 space-y-2">
                {fields.map((f, i) => (
                    <div key={i} className="flex flex-wrap items-center justify-center gap-1 text-[10px] sm:text-[11px] font-medium text-slate-400 text-center leading-tight">
                        <span className="truncate">{f.name}</span>
                        {f.isPk && <span className="text-indigo-400 font-black scale-90 shrink-0">(PK)</span>}
                        {f.isFk && <span className="text-emerald-400 font-black scale-90 shrink-0">(FK)</span>}
                    </div>
                ))}
            </div>
        </div>
    )
}

const ListEntryCard = ({ name, details, desc }: { name: string, details: string, desc: string }) => (
    <div className="border border-emerald-500/20 bg-[#0B1121] rounded-xl shadow-lg flex flex-col h-full hover:border-emerald-500/40 transition-colors">
        <div className="py-3 px-4 border-b border-emerald-500/10 bg-emerald-500/5 font-bold text-center text-white text-sm tracking-wide">
            {name}
        </div>
        <div className="p-4 flex-1 flex flex-col justify-between items-center text-center">
            <div className="text-[10px] text-slate-500 font-medium leading-relaxed mb-4">
                {details.split(', ').map((str, i) => (
                    <span key={i} className="inline-block mr-1">
                        {str}{i < details.split(', ').length - 1 ? ',' : ''}
                    </span>
                ))}
            </div>
            <div className="text-[11px] italic font-bold text-emerald-400/80">{desc}</div>
        </div>
    </div>
)

const CapabilityItem = ({ title, desc, customColor }: { title: string, desc: string, customColor?: string }) => {
    const isCyan = customColor === 'cyan';
    const iconColorClass = isCyan ? 'text-cyan-400' : 'text-purple-400';
    const iconBgClass = isCyan ? 'bg-cyan-500/10 border-cyan-500/20' : 'bg-purple-500/10 border-purple-500/20';

    return (
        <div className="flex items-start gap-3">
            <div className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border ${iconBgClass} ${iconColorClass}`}>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
            </div>
            <div>
                <h3 className="text-xs font-black text-white uppercase tracking-wider mb-1">{title}</h3>
                <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{desc}</p>
            </div>
        </div>
    )
}

const QueryChip = ({ text }: { text: string }) => (
    <div className="bg-[#111827] border border-white/5 rounded-lg px-4 py-2.5 text-[11px] text-slate-400 font-medium italic mb-2 break-words">
        {text}
    </div>
)
