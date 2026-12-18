// Main demo page: Three-phone layout with scenario controls
// Displays User, Blinkit Driver, and Rapido Driver apps side-by-side

import React, { useState, useEffect } from 'react';
import PhoneShell from './components/PhoneShell';
import UserApp from './components/UserApp/UserApp';
import BlinkitDriverApp from './components/BlinkitDriver/BlinkitDriverApp';
import RapidoDriverApp from './components/RapidoDriver/RapidoDriverApp';
import { AppStateProvider, useAppState } from './lib/AppStateContext';
import { presetScenarios } from './lib/sampleData';

function Dashboard() {
    const { state, dispatch, submitRequest } = useAppState();
    const [showLogs, setShowLogs] = useState(false);

    // Prevent background scroll when a phone is focused
    useEffect(() => {
        if (state.focusedAppId) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [state.focusedAppId]);

    // Run preset scenario
    const runScenario = (scenarioKey: keyof typeof presetScenarios) => {
        const scenario = presetScenarios[scenarioKey];
        scenario.requests.forEach((req, index) => {
            setTimeout(() => {
                submitRequest(req);
            }, index * 1000); // Stagger requests by 1 second
        });
    };

    // Reset all state
    const handleReset = () => {
        dispatch({ type: 'RESET_STATE' });
    };

    // Export logs
    const exportLogs = () => {
        const logsData = {
            timestamp: new Date().toISOString(),
            logs: state.logs,
            requests: state.requests,
            riders: state.riders,
        };
        const blob = new Blob([JSON.stringify(logsData, null, 2)], {
            type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `delivery-system-logs-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="relative min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-emerald-500/30 overflow-x-hidden">
            {/* Fixed Background Layer for Stability */}
            <div className="fixed inset-0 z-0 bg-[#020617]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(16,185,129,0.05),transparent_50%)]"></div>
                <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(#1e293b 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}></div>
            </div>

            {/* Premium Header */}
            <header className="bg-slate-900/80 backdrop-blur-3xl sticky top-0 z-[100] border-b border-white/5 px-8 py-6">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tighter flex items-center gap-3">
                            <span className="bg-emerald-500 text-black px-2 py-1 rounded-xl text-2xl shadow-[0_0_20px_rgba(16,185,129,0.5)]">U</span>
                            Unified Delivery Ecosystem
                        </h1>
                        <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.4em] mt-2 opacity-60">
                            Sustainable Urban Logistics Orchestration • v2.1
                        </p>
                    </div>
                    <div className="hidden md:flex items-center gap-6">
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">System Status</span>
                            <span className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-500/20">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981]"></span>
                                Live Mesh Active
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            <main className="relative z-10 max-w-7xl mx-auto px-8 py-12 space-y-16">
                {/* Control Center Section */}
                <section className="glass-panel rounded-[40px] shadow-2xl overflow-hidden border border-white/10">
                    <div className="bg-white/5 px-10 py-6 border-b border-white/5 flex items-center justify-between">
                        <h2 className="font-black text-white text-sm uppercase tracking-[0.2em] flex items-center gap-3">
                            <span className="p-2 bg-blue-500/10 rounded-lg text-lg">🎮</span> Master Control Center
                        </h2>
                        <div className="flex gap-4">
                            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-xl border border-white/5">
                                <span className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></span>
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Neural Link Sync</span>
                            </div>
                        </div>
                    </div>

                    <div className="p-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                            {[
                                { key: 'scenarioA', label: 'Scenario A', sub: 'High Overlap Match', color: 'emerald' },
                                { key: 'scenarioB', label: 'Scenario B', sub: 'No Match Flow', color: 'rose' },
                                { key: 'scenarioC', label: 'Scenario C', sub: 'Driver Refusal', color: 'amber' },
                                { key: 'scenarioD', label: 'Scenario D', sub: 'User Cancel', color: 'indigo' }
                            ].map((sc) => (
                                <button
                                    key={sc.key}
                                    onClick={() => runScenario(sc.key as any)}
                                    className={`group p-6 bg-slate-900/50 border border-white/5 rounded-3xl hover:border-emerald-500/50 transition-all text-left relative overflow-hidden active:scale-95 shadow-lg`}
                                >
                                    <div className="font-black text-white text-lg mb-1 group-hover:text-emerald-400 transition-colors uppercase tracking-tighter">{sc.label}</div>
                                    <div className="text-[9px] text-slate-500 font-black uppercase tracking-widest group-hover:text-slate-300">{sc.sub}</div>
                                    <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-emerald-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-4 mb-12 items-center">
                            <button onClick={handleReset} className="px-8 py-4 bg-emerald-500 text-slate-950 rounded-2xl hover:bg-emerald-400 transition-all font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95">
                                🔄 Hard Reset Simulation
                            </button>
                            <button onClick={() => setShowLogs(!showLogs)} className="px-8 py-4 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all font-black text-[10px] uppercase tracking-widest border border-white/10 active:scale-95">
                                {showLogs ? '📋 Close Telemetry' : '📋 Open Telemetry'}
                            </button>
                            <button onClick={exportLogs} className="px-8 py-4 bg-slate-900/50 text-slate-400 rounded-2xl hover:text-white transition-all font-black text-[10px] uppercase tracking-widest border border-white/5 active:scale-95">
                                💾 Download Logs
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                            {[
                                { label: 'Global Requests', val: state.requests.length, color: 'text-blue-400', glow: 'shadow-blue-500/10' },
                                { label: 'Fleet Online', val: state.riders.filter(r => r.status === 'idle').length, color: 'text-emerald-400', glow: 'shadow-emerald-500/10' },
                                { label: 'Neural Matches', val: state.pendingMatches.size, color: 'text-orange-400', glow: 'shadow-orange-500/10' }
                            ].map((s, i) => (
                                <div key={i} className={`p-8 bg-slate-900/50 rounded-[32px] border border-white/5 text-center relative overflow-hidden group transition-all shadow-2xl ${s.glow}`}>
                                    <div className={`text-6xl font-black ${s.color} relative z-10 tracking-tighter tabular-nums`}>{s.val}</div>
                                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mt-4 relative z-10 opacity-60">{s.label}</div>
                                    <div className="absolute top-0 right-0 w-32 h-32 -mr-12 -mt-12 bg-white/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {showLogs && (
                    <div className="bg-black/80 border border-white/10 text-emerald-400/80 rounded-[40px] shadow-3xl p-10 font-mono text-xs max-h-96 overflow-y-auto custom-scrollbar backdrop-blur-xl relative z-20">
                        <div className="sticky top-0 bg-transparent pb-6 mb-6 border-b border-white/10 flex items-center justify-between z-20">
                            <h3 className="font-black text-slate-500 flex items-center gap-3 uppercase tracking-[0.4em] text-[10px]">
                                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_#10b981]"></span>
                                Live Neural Telemetry
                            </h3>
                            <span className="text-[10px] font-black text-slate-700 uppercase">Buffer: 1024KB</span>
                        </div>
                        <div className="space-y-3">
                            {state.logs.length === 0 ? (
                                <div className="text-slate-700 italic font-black uppercase tracking-widest text-center py-10">Uplink Stable... Awaiting Signal</div>
                            ) : (
                                state.logs.map((log, index) => (
                                    <div key={index} className="flex gap-6 border-l-2 border-slate-900 pl-6 py-1 hover:bg-white/5 transition-colors">
                                        <span className="text-slate-800 font-black select-none w-10 tabular-nums">{index.toString().padStart(3, '0')}</span>
                                        <span className="text-emerald-400/90 leading-relaxed font-bold tracking-tight whitespace-pre-wrap">{log}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Dashboard Preview Section */}
                <section>
                    <div className="flex justify-center flex-wrap gap-12 py-8">
                        <PhoneShell title="Blinkit Drive" theme="blinkit" onClick={() => dispatch({ type: 'SET_FOCUSED_APP', payload: 'blinkit' })}>
                            <BlinkitDriverApp />
                        </PhoneShell>
                        <PhoneShell title="User Center" theme="user" onClick={() => dispatch({ type: 'SET_FOCUSED_APP', payload: 'user' })}>
                            <UserApp />
                        </PhoneShell>
                        <PhoneShell title="Rapido Drive" theme="rapido" onClick={() => dispatch({ type: 'SET_FOCUSED_APP', payload: 'rapido' })}>
                            <RapidoDriverApp />
                        </PhoneShell>
                    </div>
                </section>
            </main>

            <footer className="relative bg-slate-900/50 backdrop-blur-3xl border-t border-white/5 p-20 mt-32 text-center text-slate-500 overflow-hidden">
                <div className="max-w-7xl mx-auto flex flex-col items-center gap-10">
                    <div className="font-black text-3xl tracking-tighter text-white flex items-center gap-2">
                        unified<span className="text-emerald-500 italic">.</span>delivery
                    </div>
                    <div className="text-[11px] font-black uppercase tracking-[0.5em] max-w-2xl leading-loose opacity-40">
                        Next-Gen Neural Logistics Orchestration • v2.1.0-STABLE
                    </div>
                </div>
            </footer>

            {/* Full-screen Focus Modal */}
            {state.focusedAppId && (
                <div className="fixed inset-0 bg-black/95 z-[200] flex items-center justify-center p-4 sm:p-12 backdrop-blur-3xl animate-in fade-in duration-500 overflow-hidden">
                    <button
                        onClick={() => dispatch({ type: 'SET_FOCUSED_APP', payload: null })}
                        className="absolute top-8 right-8 text-white bg-white/5 border border-white/10 hover:bg-white/10 p-6 rounded-full transition-all group z-[210] shadow-3xl active:scale-90"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 group-hover:rotate-90 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <div className="w-full max-w-xl animate-in fade-in zoom-in-95 duration-700">
                        {state.focusedAppId === 'blinkit' && (
                            <PhoneShell title="Blinkit Drive" theme="blinkit" isFocused>
                                <BlinkitDriverApp />
                            </PhoneShell>
                        )}
                        {state.focusedAppId === 'user' && (
                            <PhoneShell title="User Center" theme="user" isFocused>
                                <UserApp />
                            </PhoneShell>
                        )}
                        {state.focusedAppId === 'rapido' && (
                            <PhoneShell title="Rapido Drive" theme="rapido" isFocused>
                                <RapidoDriverApp />
                            </PhoneShell>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function App() {
    return (
        <AppStateProvider>
            <Dashboard />
        </AppStateProvider>
    );
}
