import React, { useEffect, useState, useMemo } from 'react';

interface OrderTrackingMapProps {
    pickupCoords: [number, number];
    dropCoords: [number, number];
    riderCoords?: [number, number];
    isMatched: boolean;
    status: 'searching' | 'matched' | 'proceeding' | 'completed' | 'cancelled' | string;
}

export default function OrderTrackingMap({
    pickupCoords,
    dropCoords,
    riderCoords,
    isMatched,
    status
}: OrderTrackingMapProps) {
    const [progress, setProgress] = useState(0);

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

    const pickup = useMemo(() => coordToSvg(pickupCoords[0], pickupCoords[1]), [pickupCoords]);
    const drop = useMemo(() => coordToSvg(dropCoords[0], dropCoords[1]), [dropCoords]);
    const rider = useMemo(() => riderCoords ? coordToSvg(riderCoords[0], riderCoords[1]) : pickup, [riderCoords, pickup]);

    // Animation logic
    useEffect(() => {
        if (status === 'matched' || status === 'proceeding') {
            const interval = setInterval(() => {
                setProgress((prev) => (prev >= 1 ? 0 : prev + 0.005));
            }, 50);
            return () => clearInterval(interval);
        }
    }, [status]);

    // Calculate current animated position
    const getAnimatedPos = () => {
        const start = status === 'matched' ? rider : pickup;
        const end = status === 'matched' ? pickup : drop;

        return {
            x: start[0] + (end[0] - start[0]) * progress,
            y: start[1] + (end[1] - start[1]) * progress
        };
    };

    const currentPos = getAnimatedPos();

    return (
        <div className="mt-4 bg-[#0f172a] rounded-2xl border border-emerald-500/20 overflow-hidden relative shadow-2xl">
            <div className="absolute top-2 left-2 z-10 flex gap-2">
                <div className="px-2 py-1 bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 rounded text-[8px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">
                    Live Tracking
                </div>
                <div className="px-2 py-1 bg-white/5 backdrop-blur-md border border-white/10 rounded text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Route Optimized
                </div>
            </div>

            <svg width="300" height="140" className="w-full h-40 bg-slate-900/50">
                <defs>
                    <pattern id="grid-dots" width="20" height="20" patternUnits="userSpaceOnUse">
                        <circle cx="2" cy="2" r="1" fill="#1e293b" />
                    </pattern>
                    <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                        <stop offset="50%" stopColor="#10b981" stopOpacity="1" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.2" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <rect width="100%" height="100%" fill="url(#grid-dots)" />

                {/* Route Path */}
                <path
                    d={`M ${pickup[0]} ${pickup[1]} L ${drop[0]} ${drop[1]}`}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    className="opacity-20"
                />

                {/* Active Route Path (Trailing Effect) */}
                <path
                    d={`M ${pickup[0]} ${pickup[1]} L ${drop[0]} ${drop[1]}`}
                    fill="none"
                    stroke="url(#routeGradient)"
                    strokeWidth="2"
                    strokeDasharray="100 100"
                    strokeDashoffset={100 - progress * 100}
                    filter="url(#glow)"
                />

                {/* Pickup Marker */}
                <g transform={`translate(${pickup[0]}, ${pickup[1]})`}>
                    <circle r="4" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
                    <circle r="8" fill="#10b981" className="animate-ping opacity-20" />
                    <text y="-8" fontSize="8" fill="#10b981" textAnchor="middle" fontWeight="black" className="uppercase tracking-tighter">Pickup</text>
                </g>

                {/* Drop Marker */}
                <g transform={`translate(${drop[0]}, ${drop[1]})`}>
                    <circle r="4" fill="#0f172a" stroke="#3b82f6" strokeWidth="2" />
                    <text y="-8" fontSize="8" fill="#3b82f6" textAnchor="middle" fontWeight="black" className="uppercase tracking-tighter">Drop</text>
                </g>

                {/* Moving Rider */}
                <g transform={`translate(${currentPos.x}, ${currentPos.y})`}>
                    <circle r="6" fill="#10b981" filter="url(#glow)" />
                    <circle r="10" stroke="#10b981" strokeWidth="1" fill="none" className="animate-ping opacity-40" />
                    <text y="15" fontSize="10" textAnchor="middle">🛵</text>
                </g>
            </svg>

            <div className="absolute bottom-0 inset-x-0 bg-slate-900/80 backdrop-blur-md border-t border-white/5 p-2 flex justify-between items-center">
                <div className="flex flex-col">
                    <span className="text-[7px] text-slate-500 font-black uppercase tracking-[0.2em]">Route Optimization</span>
                    <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">SHORTEST PATH [ACTIVE]</span>
                </div>
                <div className="text-right flex flex-col items-end">
                    <span className="text-[7px] text-slate-500 font-black uppercase tracking-[0.2em]">Efficiency Protocol</span>
                    <span className="text-[10px] text-blue-400 font-black uppercase tracking-widest">OPTIMAL SOLUTION α-9</span>
                </div>
            </div>
        </div>
    );
}
