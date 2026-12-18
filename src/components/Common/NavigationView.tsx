import React, { useEffect, useState, useMemo } from 'react';
import { useAppState } from '@/lib/AppStateContext';

interface NavigationViewProps {
    riderId: string;
    onComplete: () => void;
}

export default function NavigationView({ riderId, onComplete }: NavigationViewProps) {
    const { state, dispatch } = useAppState();
    const [progress, setProgress] = useState(0);

    const rider = state.riders.find(r => r.id === riderId);
    const match = state.pendingMatches.get(riderId);

    // Mumbai coordinate bounds (same as MapMini)
    const minLat = 19.05;
    const maxLat = 19.10;
    const minLon = 72.87;
    const maxLon = 72.93;

    const coordToSvg = (lat: number, lon: number): [number, number] => {
        const x = ((lon - minLon) / (maxLon - minLon)) * 280 + 10;
        const y = ((maxLat - lat) / (maxLat - minLat)) * 120 + 10;
        return [x, y];
    };

    // Extract points from bestSequence if it exists
    const routePoints = useMemo(() => {
        if (match && match.bestSequence) {
            return match.bestSequence.map((c: [number, number]) => coordToSvg(c[0], c[1]));
        }
        return [];
    }, [match]);

    // Animation logic
    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => (prev >= 1 ? 0 : prev + 0.002));
        }, 30);
        return () => clearInterval(interval);
    }, []);

    // Calculate current animated position along the multi-point path
    const currentPos = useMemo(() => {
        if (routePoints.length < 2) return { x: 150, y: 70 };

        const segmentCount = routePoints.length - 1;
        const totalProgress = progress * segmentCount;
        const currentSegment = Math.floor(totalProgress);
        const segmentProgress = totalProgress - currentSegment;

        if (currentSegment >= segmentCount) return { x: routePoints[segmentCount][0], y: routePoints[segmentCount][1] };

        const start = routePoints[currentSegment];
        const end = routePoints[currentSegment + 1];

        return {
            x: start[0] + (end[0] - start[0]) * segmentProgress,
            y: start[1] + (end[1] - start[1]) * segmentProgress
        };
    }, [routePoints, progress]);

    if (!rider) return null;

    return (
        <div className="flex flex-col h-full bg-[#020617] text-white overflow-hidden animate-in slide-in-from-right duration-500">
            {/* Top Navigation Bar */}
            <div className="p-6 bg-slate-900/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between z-20">
                <div>
                    <h2 className="text-xs font-black text-emerald-400 uppercase tracking-[0.3em]">Active Navigation</h2>
                    <p className="text-lg font-black tracking-tighter mt-1 uppercase">To: Multiple Drop Points</p>
                </div>
                <div className="bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 text-[10px] font-black text-emerald-400 animate-pulse uppercase tracking-widest">
                    LIVE
                </div>
            </div>

            {/* Immersive Map Area */}
            <div className="flex-1 relative bg-slate-950 overflow-hidden">
                {/* Dynamic Map Grid Background */}
                <div className="absolute inset-0 opacity-20"
                    style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #1e293b 1px, transparent 0) ', backgroundSize: '24px 24px' }}></div>

                {/* The Route & Rider SVG */}
                <svg viewBox="0 0 300 140" className="w-full h-full object-cover p-10 transform scale-125 md:scale-150">
                    <defs>
                        <linearGradient id="navGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="1" />
                        </linearGradient>
                        <filter id="navGlow">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Route Path */}
                    {routePoints.length > 1 && (
                        <path
                            d={`M ${routePoints.map(p => `${p[0]},${p[1]}`).join(' L ')}`}
                            fill="none"
                            stroke="#1e293b"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    )}

                    {/* Active Glowing Path */}
                    {routePoints.length > 1 && (
                        <path
                            d={`M ${routePoints.map(p => `${p[0]},${p[1]}`).join(' L ')}`}
                            fill="none"
                            stroke="url(#navGradient)"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter="url(#navGlow)"
                        />
                    )}

                    {/* Waypoints */}
                    {routePoints.map((p, i) => (
                        <g key={i} transform={`translate(${p[0]}, ${p[1]})`}>
                            <circle r={i === 0 || i === routePoints.length - 1 ? "4" : "3"}
                                fill={i === 0 ? "#10b981" : i === routePoints.length - 1 ? "#3b82f6" : "#f59e0b"}
                                className={i === 0 ? "animate-pulse" : ""} />
                            <text y="10" fontSize="6" fill="white" textAnchor="middle" fontWeight="black" className="uppercase tracking-tighter opacity-60">
                                {i === 0 ? 'Start' : i === routePoints.length - 1 ? 'End' : `Node ${i}`}
                            </text>
                        </g>
                    ))}

                    {/* Moving Navigator Icon */}
                    <g transform={`translate(${currentPos.x}, ${currentPos.y}) scale(1.5)`}>
                        <circle r="6" fill="#10b981" filter="url(#navGlow)" />
                        <circle r="10" stroke="#10b981" strokeWidth="1" fill="none" className="animate-ping opacity-40" />
                        <text y="4" fontSize="10" textAnchor="middle">🛵</text>
                    </g>
                </svg>

                {/* Speedometer Overlay */}
                <div className="absolute bottom-10 left-6 z-10 flex flex-col gap-4">
                    <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 p-4 rounded-3xl shadow-2xl">
                        <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] block mb-1">Velocity</span>
                        <span className="text-3xl font-black text-white italic tracking-tighter">42 <span className="text-sm text-slate-500 not-italic uppercase tracking-widest font-black">KM/H</span></span>
                    </div>
                    <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 p-4 rounded-3xl shadow-2xl">
                        <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] block mb-1">Optimal Path</span>
                        <span className="text-xl font-black text-emerald-400 tracking-tighter">98.2% EFFICIENCY</span>
                    </div>
                </div>

                {/* Navigation Instructions */}
                <div className="absolute top-10 inset-x-6 z-10">
                    <div className="bg-blue-600 p-6 rounded-[32px] shadow-3xl border border-blue-400/30 flex items-center gap-6">
                        <div className="bg-white/10 p-4 rounded-2xl text-3xl">⬆️</div>
                        <div>
                            <p className="text-blue-100/60 text-[10px] font-black uppercase tracking-[0.2em] mb-1">In 400 meters</p>
                            <p className="text-xl font-black text-white uppercase tracking-tighter">Head North-West to Nexus Bridge</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Completion Panel */}
            <div className="p-8 bg-slate-900/90 border-t border-white/5 backdrop-blur-3xl z-20">
                <div className="flex justify-between items-center mb-8">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Distance Left</span>
                        <span className="text-2xl font-black text-white tracking-widest uppercase">1.4 KM</span>
                    </div>
                    <div className="text-right">
                        <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Estimated Arrival</span>
                        <span className="text-2xl font-black text-emerald-400 tracking-widest uppercase">3 MIN</span>
                    </div>
                </div>

                <button
                    onClick={onComplete}
                    className="w-full bg-emerald-500 text-slate-950 py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-xs hover:bg-emerald-400 transition-all shadow-[0_0_50px_rgba(16,185,129,0.3)] active:scale-95 flex items-center justify-center gap-3"
                >
                    <span>Complete Missions</span>
                    <span className="text-xl">🏁</span>
                </button>
            </div>
        </div>
    );
}
