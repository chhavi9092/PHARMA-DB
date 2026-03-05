import { SignIn } from "@clerk/clerk-react";
import { dark } from "@clerk/themes";
import { Zap, Search, ShieldCheck, Activity, Globe, Cpu } from "lucide-react";

export default function LandingPage() {
    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-[#0B1121] text-white font-sans selection:bg-indigo-500/30 overflow-hidden">
            {/* Ambient Background Elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[800px] h-[800px] bg-indigo-600/10 rounded-full blur-[150px] animate-pulse"></div>
                <div className="absolute bottom-[-5%] left-[-5%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px]"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]"></div>
            </div>

            {/* Left side: Hero & Features */}
            <div className="flex-[1.2] flex flex-col justify-center px-8 lg:px-24 py-16 lg:py-0 relative z-10">
                <div className="max-w-3xl">
                    {/* Logo Section */}
                    <div className="flex items-center gap-4 mb-12 animate-fadeIn">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-2xl blur opacity-40 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                            <div className="relative flex items-center gap-1.5 bg-[#111827] p-2 rounded-2xl border border-white/10 shadow-2xl">
                                <div className="w-5 h-10 bg-indigo-500 rounded-[4px] shadow-[0_0_20px_rgba(99,102,241,0.5)]"></div>
                                <div className="w-5 h-10 bg-blue-500 rounded-[4px] shadow-[0_0_20px_rgba(59,130,246,0.5)]"></div>
                                <div className="w-5 h-10 bg-emerald-500 rounded-[4px] shadow-[0_0_20px_rgba(52,211,153,0.5)]"></div>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-3xl font-black tracking-tighter text-white uppercase italic leading-none">
                                Pharma DB
                            </span>
                            <span className="text-[10px] font-black tracking-[0.4em] text-indigo-400 uppercase leading-none mt-1.5 ml-0.5">
                                Neural Cluster v2.4
                            </span>
                        </div>
                    </div>

                    <h1 className="text-[3.8rem] lg:text-[5.2rem] font-black tracking-tight mb-8 leading-[0.95] text-white animate-slideUp">
                        Predictive Intelligence
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-blue-400 to-emerald-400">
                            for Modern Logistics.
                        </span>
                    </h1>

                    <p className="text-xl text-slate-400 mb-16 max-w-xl font-medium leading-relaxed animate-fadeIn" style={{ animationDelay: '200ms' }}>
                        Transforming pharmaceutical list targeting with agentic AI models. Real-time insights, automated extraction, and secure neural processing.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-fadeIn" style={{ animationDelay: '400ms' }}>
                        <Feature
                            icon={<Cpu className="w-5 h-5 text-indigo-400" />}
                            title="Neural Retrieval"
                            description="Deep-learning optimized provider targeting."
                        />
                        <Feature
                            icon={<Activity className="w-5 h-5 text-emerald-400" />}
                            title="Vitals Sync"
                            description="Real-time pharmaceutical data synchronization."
                        />
                        <Feature
                            icon={<Globe className="w-5 h-5 text-blue-400" />}
                            title="Global Secure Edge"
                            description="Military-grade encryption for clinical data."
                        />
                        <Feature
                            icon={<ShieldCheck className="w-5 h-5 text-amber-400" />}
                            title="Entropy Lockdown"
                            description="Advanced RBAC and audit-trail persistence."
                        />
                    </div>
                </div>
            </div>

            {/* Right side: Authentication */}
            <div className="flex-1 flex items-center justify-center p-8 lg:p-0 relative">
                <div className="absolute inset-0 bg-indigo-600/[0.02] backdrop-blur-[2px] hidden lg:block"></div>
                <div className="relative z-20 w-full max-w-md animate-scaleIn">
                    {/* Shadow decoration for the card */}
                    <div className="absolute -inset-4 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-[2.5rem] blur-3xl -z-10 group-hover:opacity-40 transition-opacity"></div>

                    <SignIn
                        signUpFallbackRedirectUrl="/dashboard"
                        fallbackRedirectUrl="/dashboard"
                        routing="hash"
                        appearance={{
                            baseTheme: dark,
                            elements: {
                                card: 'bg-[#111827]/90 border border-slate-800/60 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-[2rem] backdrop-blur-xl',
                                formButtonPrimary: 'bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 rounded-2xl shadow-lg shadow-indigo-600/20 transition-all active:scale-95 text-sm uppercase tracking-widest',
                                headerTitle: 'text-3xl font-black tracking-tight text-white mb-2 text-center w-full',
                                headerSubtitle: 'text-slate-500 font-bold uppercase tracking-widest text-[10px] text-center w-full',
                                socialButtonsBlockButton: 'bg-[#1D283A] border border-slate-700/50 hover:bg-slate-800 transition-all rounded-2xl text-sm font-bold',
                                formFieldInput: 'bg-[#0B1121] border-slate-800/60 focus:border-indigo-500/50 rounded-xl h-12 font-medium',
                                footerActionText: 'text-slate-500 font-bold',
                                footerActionLink: 'text-indigo-400 hover:text-indigo-300 font-black',
                                dividerText: 'text-slate-600 font-black uppercase tracking-widest text-[10px]',
                                identityPreviewText: 'text-white font-bold',
                                identityPreviewEditButtonIcon: 'text-indigo-400',
                            }
                        }}
                    />
                </div>

                {/* Visual accents for the right side */}
                <div className="absolute top-24 right-24 w-32 h-32 border-t-2 border-r-2 border-indigo-500/20 rounded-tr-3xl hidden lg:block"></div>
                <div className="absolute bottom-24 left-24 w-32 h-32 border-b-2 border-l-2 border-blue-500/20 rounded-bl-3xl hidden lg:block"></div>
            </div>
        </div>
    );
}

function Feature({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="flex items-start gap-4 p-4 rounded-3xl hover:bg-white/[0.02] transition-colors group cursor-default">
            <div className="mt-1 w-12 h-12 rounded-2xl bg-[#111827] flex items-center justify-center border border-slate-800 shadow-xl shrink-0 group-hover:border-indigo-500/30 group-hover:scale-110 transition-all">
                {icon}
            </div>
            <div>
                <h3 className="font-black text-white mb-1.5 tracking-tight uppercase text-xs">{title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed font-medium">{description}</p>
            </div>
        </div>
    );
}
