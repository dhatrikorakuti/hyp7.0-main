// RequestStatus: Shows live status of user's requests
// Displays matching progress, ETA, pricing, and discounts

import React from 'react';
import { useAppState } from '@/lib/AppStateContext';
import OrderTrackingMap from './OrderTrackingMap';

export default function RequestStatus() {
  const { state } = useAppState();

  // Get user's active requests (not completed or cancelled)
  const activeRequests = state.requests.filter(
    (r) => r.status !== 'completed' && r.status !== 'cancelled'
  );

  if (activeRequests.length === 0) {
    return (
      <div className="bg-[#0f172a]/80 border-t border-white/5 p-8 backdrop-blur-xl">
        <p className="text-center text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] opacity-40">
          Neural Uplink Idle
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#0f172a]/95 border-t border-white/10 p-6 max-h-[500px] overflow-y-auto backdrop-blur-2xl">
      <h3 className="font-black text-white text-[10px] uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
        Active Operations
      </h3>
      <div className="space-y-4">
        {activeRequests.map((request) => {
          const isMatched = request.status === 'matched';
          const isSearching = request.status === 'searching';
          const isProceeding = request.status === 'proceeding';
          const discount = request.finalPrice
            ? request.basePrice - request.finalPrice
            : 0;

          // Find the assigned rider coordinates if available
          const rider = state.riders.find(r => r.id === request.assignedRiderId);

          return (
            <div
              key={request.id}
              className={`p-4 rounded-2xl border transition-all duration-500 relative overflow-hidden group ${isMatched
                ? 'border-emerald-500/30 bg-emerald-500/5 shadow-[0_0_40px_rgba(16,185,129,0.05)]'
                : isSearching
                  ? 'border-yellow-500/30 bg-yellow-500/5 shadow-[0_0_40px_rgba(234,179,8,0.05)]'
                  : 'border-blue-500/30 bg-blue-500/5'
                }`}
            >
              {/* Background Glow for Matched */}
              {isMatched && <div className="absolute inset-0 bg-emerald-500/5 animate-pulse"></div>}

              {/* Request type and ID */}
              <div className="flex items-center justify-between mb-4 relative z-10">
                <span className="font-black text-white text-xs flex items-center gap-2 tracking-tighter uppercase">
                  <span className="text-base">{request.type === 'order' ? '🛒' : '🚗'}</span>
                  {request.type === 'order' ? 'Payload' : 'Transit'} <span className="text-slate-500 opacity-60">#{request.id.slice(-6)}</span>
                </span>
                <span
                  className={`text-[9px] px-2.5 py-1 rounded-full font-black uppercase tracking-widest border transition-colors ${isMatched
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                    : isSearching
                      ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20 animate-pulse'
                      : 'bg-blue-500/20 text-blue-400 border-blue-500/20'
                    }`}
                >
                  {isMatched
                    ? 'DUAL MATCHED'
                    : isSearching
                      ? 'SCANNING FOR OPS'
                      : 'IN TRANSIT'}
                </span>
              </div>

              {/* Store name for orders */}
              {request.storeName && (
                <p className="text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-wider relative z-10">
                  Origin: <span className="text-white">{request.storeName}</span>
                </p>
              )}

              {/* Map Demonstration */}
              {(isMatched || isProceeding) && (
                <div className="relative z-10 my-4">
                  <OrderTrackingMap
                    pickupCoords={request.pickupCoords}
                    dropCoords={request.dropCoords}
                    riderCoords={rider?.currentCoords}
                    isMatched={isMatched}
                    status={request.status ?? 'searching'}
                  />
                </div>
              )}

              {/* Pricing info */}
              <div className="flex items-center justify-between text-[11px] font-black relative z-10">
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 uppercase tracking-widest text-[9px]">Credits</span>
                  {discount > 0 ? (
                    <div className="flex items-center gap-2">
                      <span className="line-through text-slate-600">₹{request.basePrice}</span>
                      <span className="text-emerald-400 text-sm">₹{request.finalPrice}</span>
                      <div className="bg-emerald-500/10 px-1.5 py-0.5 rounded text-[8px] text-emerald-400 border border-emerald-500/20">
                        -{((discount / request.basePrice) * 100).toFixed(0)}%
                      </div>
                    </div>
                  ) : (
                    <span className="text-white text-sm font-black">₹{request.basePrice}</span>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-slate-500 uppercase tracking-widest text-[9px] block mb-0.5">Time Horizon</span>
                  <span className="text-white font-black text-sm tabular-nums">
                    {request.finalEta || request.baseEtaMinutes} MIN
                  </span>
                </div>
              </div>

              {/* Match details */}
              {isMatched && request.overlapPercent && (
                <div className="mt-4 pt-4 border-t border-emerald-500/10 relative z-10">
                  <div className="flex justify-between items-center bg-emerald-500/5 p-2 rounded-xl border border-emerald-500/10">
                    <div>
                      <p className="text-[9px] text-emerald-400/70 font-black uppercase tracking-widest">Efficiency Multiplier</p>
                      <p className="text-xs text-emerald-400 font-extrabold">{request.overlapPercent.toFixed(1)}% Shared Route</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-emerald-400/70 font-black uppercase tracking-widest">Co-Uplink</p>
                      <p className="text-xs text-emerald-400 font-extrabold">NODE-{request.matchedWithRequestId?.slice(-4)}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Discount badge */}
              {request.wantsDiscount && isSearching && (
                <div className="mt-4 text-[9px] text-yellow-500/80 bg-yellow-500/5 px-3 py-2 rounded-xl border border-yellow-500/10 font-black uppercase tracking-widest text-center animate-pulse">
                  Searching for shared transit overlap...
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


