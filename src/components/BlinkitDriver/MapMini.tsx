import React from 'react';
import { Rider } from '@/lib/sampleData';
import { haversine } from '@/lib/matchingEngine';

interface MapMiniProps {
  riders: Rider[];
  pendingMatches?: Map<string, any>;
}

export default function MapMini({ riders, pendingMatches }: MapMiniProps) {
  // Mumbai coordinate bounds for mapping
  const minLat = 19.05;
  const maxLat = 19.10;
  const minLon = 72.87;
  const maxLon = 72.93;

  // Convert lat/lon to SVG coordinates
  const coordToSvg = (lat: number, lon: number): [number, number] => {
    const x = ((lon - minLon) / (maxLon - minLon)) * 280 + 10;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 120 + 10;
    return [x, y];
  };

  return (
    <div className="bg-white p-3 border-b border-gray-200">
      <style>{`
        @keyframes flow {
          to { stroke-dashoffset: -20; }
        }
        .path-flow {
          stroke-dasharray: 10 5;
          animation: flow 2s linear infinite;
        }
      `}</style>
      <h3 className="text-sm font-semibold text-gray-700 mb-2 font-mono uppercase tracking-wider flex justify-between">
        <span>ECO-Route Flow</span>
        <span className="text-[10px] text-emerald-600 animate-pulse">● Live Integration</span>
      </h3>
      <div className="bg-gray-100 rounded-lg overflow-hidden border border-gray-300 relative">
        <svg width="300" height="140" className="w-full">
          {/* Background grid */}
          <defs>
            <pattern
              id="grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="300" height="140" fill="url(#grid)" />

          {/* Sustainable Paths */}
          {riders.map(rider => {
            const match = pendingMatches?.get(rider.id);
            if (!match) return null;

            const points = match.bestSequence.map((coord: [number, number]) => {
              const [sx, sy] = coordToSvg(coord[0], coord[1]);
              return `${sx},${sy}`;
            }).join(' ');

            return (
              <g key={`flow-group-${rider.id}`}>
                <polyline
                  points={points}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeOpacity="0.2"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2"
                  className="path-flow"
                />

                {/* Sequence nodes (Pickups/Drops) */}
                {match.bestSequence.map((coord: [number, number], idx: number) => {
                  if (idx === 0) return null; // First point is starting rider pos
                  const [nx, ny] = coordToSvg(coord[0], coord[1]);
                  const icons = ["👤", "📦", "🏠", "📍", "🏁"];
                  return (
                    <g key={`node-${rider.id}-${idx}`}>
                      <circle cx={nx} cy={ny} r="3" fill="#059669" />
                      <text x={nx} y={ny + 8} fontSize="10" textAnchor="middle">{icons[idx] || "📍"}</text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Rider markers */}
          {riders.map((rider) => {
            const [x, y] = coordToSvg(
              rider.currentCoords[0],
              rider.currentCoords[1]
            );
            const color =
              rider.status === 'idle'
                ? '#22c55e'
                : rider.status === 'onTask'
                  ? '#f59e0b'
                  : '#6b7280';

            const match = pendingMatches?.get(rider.id);
            const hasMatch = !!match;

            // Distance to next point
            let distToNext = 0;
            if (match && match.bestSequence) {
              const nextPoint = match.bestSequence.find((c: [number, number]) =>
                Math.hypot(c[0] - rider.currentCoords[0], c[1] - rider.currentCoords[1]) > 0.0001
              );
              if (nextPoint) {
                distToNext = haversine(rider.currentCoords, nextPoint);
              }
            }

            return (
              <g key={rider.id}>
                {hasMatch && (
                  <circle cx={x} cy={y} r="10" fill="#10b981" className="animate-ping opacity-20" />
                )}
                <circle cx={x} cy={y} r="6" fill={color} stroke="white" strokeWidth="2" />

                {/* Distance Badge */}
                {hasMatch && distToNext > 0 && (
                  <g>
                    <rect x={x + 8} y={y - 15} width="35" height="12" rx="4" fill="white" stroke="#10b981" strokeWidth="0.5" />
                    <text x={x + 10} y={y - 6} fontSize="7" fontWeight="bold" fill="#065f46">
                      {distToNext.toFixed(1)} km
                    </text>
                  </g>
                )}

                <text x={x} y={y - 18} fontSize="8" fill="#374151" textAnchor="middle" fontWeight="black">
                  {rider.name.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[9px] font-bold uppercase">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="text-gray-500">Idle</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-orange-500"></div>
          <span className="text-gray-500">Active</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-0.5 bg-emerald-500 animate-pulse"></div>
          <span className="text-emerald-600 italic">Eco-Flow Active</span>
        </div>
      </div>
    </div>
  );
}
