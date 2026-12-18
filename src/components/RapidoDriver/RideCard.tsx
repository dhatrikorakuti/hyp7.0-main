// RideCard: Displays dual-task opportunity for Rapido driver
// Shows both ride and delivery details with accept/reject actions

import React from 'react';
import { useAppState } from '@/lib/AppStateContext';
import { MatchCandidate } from '@/lib/matchingEngine';

interface RideCardProps {
  match: MatchCandidate;
  riderId: string;
  onAccept?: () => void;
}

export default function RideCard({ match, riderId, onAccept }: RideCardProps) {
  const { dispatch } = useAppState();

  const deliveryReq = match.userRequests.find((r) => r.type === 'order');
  const rideReq = match.userRequests.find((r) => r.type === 'ride');

  const handleAccept = () => {
    dispatch({
      type: 'RIDER_ACCEPT',
      payload: {
        riderId,
        requestIds: match.userRequests.map((r) => r.id),
      },
    });
    if (onAccept) onAccept();
  };

  const handleReject = () => {
    dispatch({
      type: 'RIDER_REJECT',
      payload: {
        riderId,
        requestIds: match.userRequests.map((r) => r.id),
      },
    });
  };

  return (
    <div className="bg-[#1e293b]/50 backdrop-blur-xl p-5 rounded-[28px] border border-amber-500/30 shadow-[0_0_50px_rgba(245,158,11,0.1)] relative overflow-hidden group hover:border-amber-500/50 transition-all duration-500">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-amber-500/10 transition-colors"></div>

      {/* Header */}
      <div className="flex items-center justify-between mb-5 relative z-10">
        <h4 className="font-black text-white text-[11px] uppercase tracking-[0.2em] flex items-center gap-2">
          <span className="text-lg animate-pulse">⚡</span>
          Transit Match Protocol
        </h4>
        <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full font-black uppercase tracking-widest shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          {match.overlapPercent.toFixed(0)}% Overlap
        </span>
      </div>

      {/* Rider info */}
      <div className="mb-4 p-3 bg-white/5 rounded-2xl border border-white/5 flex items-center justify-between relative z-10">
        <div>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Fleet Agent</p>
          <p className="text-xs font-black text-white">{match.rider.name}</p>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Classification</p>
          <p className="text-[10px] font-black text-amber-400 uppercase tracking-tighter">
            {match.rider.type === 'hybrid' ? '🔄 Hybrid Unit' : '🚗 Transit Only'}
          </p>
        </div>
      </div>

      {/* Task details */}
      <div className="space-y-3 mb-5 relative z-10">
        {/* Ride task */}
        {rideReq && (
          <div className="p-4 bg-white/5 rounded-2xl border border-blue-500/10 group-hover:bg-white/10 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[9px] font-black text-blue-500/60 uppercase tracking-[0.2em] mb-1">Transit Alpha</p>
                <p className="text-xs font-black text-white flex items-center gap-2">
                  <span className="text-sm">🚗</span> Passenger Uplink
                </p>
              </div>
              <p className="text-xs font-black text-emerald-400">₹{rideReq.basePrice}</p>
            </div>
            <p className="text-[9px] text-slate-500 font-bold mt-2 tracking-widest">TRACE_ID: #{rideReq.id.slice(-6)}</p>
          </div>
        )}

        {/* Delivery task */}
        {deliveryReq && (
          <div className="p-4 bg-white/5 rounded-2xl border border-amber-500/10 group-hover:bg-white/10 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[9px] font-black text-amber-500/60 uppercase tracking-[0.2em] mb-1">Payload Beta</p>
                <p className="text-xs font-black text-white flex items-center gap-2">
                  <span className="text-sm">📦</span> {deliveryReq.storeName || 'Logistic Hub'}
                </p>
              </div>
              <p className="text-xs font-black text-emerald-400">₹{deliveryReq.basePrice}</p>
            </div>
            <p className="text-[9px] text-slate-500 font-bold mt-2 tracking-widest">TRACE_ID: #{deliveryReq.id.slice(-6)}</p>
          </div>
        )}
      </div>

      {/* Earnings & time info */}
      <div className="grid grid-cols-2 gap-3 mb-5 relative z-10">
        <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-center group-hover:bg-white/10 transition-colors">
          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Detour Lag</p>
          <p className="text-sm font-black text-orange-400">
            +{match.extraDetourMins.toFixed(1)} MIN
          </p>
        </div>
        <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-center group-hover:bg-white/10 transition-colors">
          <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Bonus Credits</p>
          <p className="text-sm font-black text-emerald-400">₹{match.riderIncentive}</p>
        </div>
      </div>

      {/* Route sequence info */}
      <div className="mb-6 px-4 py-2 border-l-2 border-amber-500/30 relative z-10">
        <p className="text-[10px] font-black text-slate-400 tracking-wide">
          <span className="text-white uppercase tracking-widest">Protocol:</span> {match.bestSequence.length - 1} Junction Stops •{' '}
          <span className="text-amber-400">{match.estimatedCompletionTime.toFixed(0)} MIN</span> Horizon
        </p>
        <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-1">Sequence optimized for minimal mesh detour</p>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 relative z-10">
        <button
          onClick={handleReject}
          className="flex-1 bg-slate-800 text-slate-400 py-3.5 rounded-[18px] font-black uppercase tracking-widest text-[10px] hover:bg-slate-700 hover:text-white transition-all active:scale-95"
        >
          Decline
        </button>
        <button
          onClick={handleAccept}
          className="flex-[2] bg-amber-500 text-slate-950 py-3.5 rounded-[18px] font-black uppercase tracking-widest text-[10px] hover:bg-amber-400 transition-all shadow-[0_0_30px_rgba(245,158,11,0.2)] hover:shadow-[0_0_40px_rgba(245,158,11,0.4)] active:scale-95 animate-glow"
        >
          Authorize Dual Mission
        </button>
      </div>
    </div>
  );
}

