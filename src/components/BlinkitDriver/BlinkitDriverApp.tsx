// BlinkitDriverApp: Driver interface for delivery tasks
// Shows available tasks, dual-task opportunities, and earnings

import React, { useState } from 'react';
import { useAppState } from '@/lib/AppStateContext';
import TaskCard from './TaskCard';
import MapDynamic from '../Common/MapDynamic';
import NavigationView from '../Common/NavigationView';

export default function BlinkitDriverApp() {
  const { state, dispatch } = useAppState();
  const [activeNavigationRiderId, setActiveNavigationRiderId] = useState<string | null>(null);

  // Get Blinkit and hybrid riders
  const blinkitRiders = state.riders.filter(
    (r) => r.type === 'blinkit' || r.type === 'hybrid'
  );

  // If a rider is in active navigation mode, show the NavigationView
  if (activeNavigationRiderId) {
    const rider = blinkitRiders.find(r => r.id === activeNavigationRiderId);
    if (rider && rider.status === 'onTask') {
      return (
        <NavigationView
          riderId={activeNavigationRiderId}
          onComplete={() => {
            // Complete all requests assigned to this rider
            const requests = state.requests.filter(req => req.assignedRiderId === activeNavigationRiderId && (req.status === 'proceeding' || req.status === 'matched'));
            requests.forEach(req => dispatch({ type: 'COMPLETE_TASK', payload: { requestId: req.id } }));
            setActiveNavigationRiderId(null);
          }}
        />
      );
    } else {
      setActiveNavigationRiderId(null);
    }
  }

  // Get pending matches for these riders
  const pendingMatches = Array.from(state.pendingMatches.entries()).filter(
    ([riderId]) => blinkitRiders.some((r) => r.id === riderId)
  );

  // Get assigned tasks for these riders
  const assignedTasks = state.requests.filter(
    (req) =>
      (req.status === 'proceeding' || req.status === 'matched') &&
      req.type === 'order' &&
      blinkitRiders.some((r) => r.id === req.assignedRiderId)
  );

  // Get active tasks taken by OTHER fleet (Rapido-only riders)
  const networkActiveTasks = state.requests.filter(
    (req) =>
      req.status === 'proceeding' &&
      req.type === 'order' &&
      state.riders.some(r => r.id === req.assignedRiderId && r.type === 'rapido')
  );

  // Get searching requests (potential sustainable opportunities)
  const searchingRequests = state.requests.filter(
    (req) => req.status === 'searching' && req.type === 'order'
  );

  return (
    <div className="bg-[#0f172a] min-h-full flex flex-col">
      {/* Driver status section */}
      <div className="bg-[#0f172a]/95 backdrop-blur-xl p-4 border-b border-white/5 sticky top-0 z-[100] shrink-0">
        <h2 className="font-black text-[10px] text-gray-400 uppercase tracking-widest mb-3">Available Fleet</h2>
        <div className="space-y-2">
          {blinkitRiders.map((rider) => (
            <div
              key={rider.id}
              onClick={() => rider.status === 'onTask' && setActiveNavigationRiderId(rider.id)}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${rider.status === 'onTask' ? 'bg-orange-500/10 border-orange-500/30' : 'bg-white/5 border-white/5'
                } hover:bg-white/10`}
            >
              <div>
                <p className="font-bold text-white text-sm">{rider.name}</p>
                <p className="text-[10px] font-bold text-yellow-400/70 uppercase tracking-tighter">
                  {rider.type === 'hybrid' ? '🔄 Hybrid' : '📦 Delivery'} • {rider.earningsRate}x Rate
                </p>
              </div>
              <span
                className={`text-[9px] px-2 py-1 rounded-full font-black uppercase tracking-widest ${rider.status === 'idle'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                  : 'bg-orange-500/20 text-orange-400 border border-orange-500/20 animate-pulse'
                  }`}
              >
                {rider.status === 'idle' ? 'Ready' : 'In Transit'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Content wrapper */}
      <div className="flex-1 flex flex-col">
        {/* Map real view */}
        <div className="p-4 shrink-0">
          <MapDynamic
            riders={blinkitRiders}
            requests={state.requests}
            pendingMatches={state.pendingMatches}
            height="180px"
            className="rounded-2xl border-white/5 shadow-2xl"
          />
        </div>

        {/* Pending matches section */}
        {pendingMatches.length > 0 && (
          <div className="p-4 bg-[#1e293b]/30 border-y border-white/5 shrink-0">
            <h3 className="font-black text-[10px] text-yellow-400 uppercase tracking-[0.2em] mb-4 flex items-center">
              <span className="mr-2 text-base">🎯</span>
              Matching Opportunities
            </h3>
            <div className="space-y-4">
              {pendingMatches.map(([riderId, match]) => (
                <TaskCard
                  key={riderId}
                  match={match}
                  riderId={riderId}
                  onAccept={() => setActiveNavigationRiderId(riderId)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Active tasks section */}
        {assignedTasks.length > 0 && (
          <div className="p-4 shrink-0">
            <h3 className="font-black text-[10px] text-gray-400 uppercase tracking-widest mb-4">Live Operations</h3>
            <div className="space-y-3">
              {assignedTasks.map((task) => {
                const rider = blinkitRiders.find((r) => r.id === task.assignedRiderId);
                return (
                  <div
                    key={task.id}
                    onClick={() => rider && setActiveNavigationRiderId(rider.id)}
                    className="p-4 bg-white/5 rounded-2xl border border-yellow-400/20 hover:bg-white/10 transition-all shadow-lg animate-glow cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-black text-xs text-white flex items-center gap-2">
                        <span className="text-sm">📦</span> {task.storeName || 'Delivery'}
                      </span>
                      <span className="text-[10px] font-black group-hover:text-yellow-400 transition-colors uppercase flex items-center gap-2">
                        Navigate <span className="text-xs">➡️</span>
                      </span>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Status</p>
                        <p className="text-xs font-black text-yellow-400 uppercase">{task.status === 'matched' ? 'Dual Payload' : 'Standard Delivery'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">ETA</p>
                        <p className="text-sm font-black text-white">{task.finalEta || task.baseEtaMinutes} MIN</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Searching requests broadcast */}
        {searchingRequests.length > 0 && (
          <div className="p-4 bg-emerald-500/5 border-y border-emerald-500/20 shrink-0">
            <h3 className="font-black text-[10px] text-emerald-400 uppercase tracking-[0.2em] mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                Sustainable Mesh Broadcast
              </span>
              <span className="text-[8px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">LIVE UNIT</span>
            </h3>
            <div className="space-y-3">
              {searchingRequests.map((req) => (
                <div key={req.id} className="p-4 bg-slate-900/80 border border-emerald-500/30 rounded-2xl flex justify-between items-center shadow-lg group">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm">🏪</span>
                      <span className="text-xs font-black text-white">{req.storeName}</span>
                    </div>
                    <p className="text-[10px] font-bold text-emerald-400/80 uppercase">Awaiting Sustainable Pair...</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-white mb-2">₹{req.basePrice}</p>
                    <button
                      onClick={() => {
                        const rider = blinkitRiders.find(r => r.status === 'idle');
                        if (rider) {
                          dispatch({ type: 'ASSIGN_RIDER', payload: { requestId: req.id, riderId: rider.id } });
                        }
                      }}
                      className="text-[8px] font-black bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-lg border border-emerald-400/50 hover:bg-emerald-400 transition-all opacity-0 group-hover:opacity-100 uppercase tracking-widest"
                    >
                      Claim
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Network Activity (Active in other fleet) */}
        {networkActiveTasks.length > 0 && (
          <div className="p-4 opacity-50 shrink-0">
            <h3 className="font-black text-[10px] text-slate-500 uppercase tracking-widest mb-4">Cross-Fleet Activity</h3>
            <div className="space-y-2">
              {networkActiveTasks.map(task => (
                <div key={task.id} className="p-3 border border-white/5 rounded-xl flex items-center justify-between bg-white/[0.02]">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">📦 {task.storeName}</span>
                  <span className="text-[8px] font-black text-amber-400 uppercase bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">Claimed by Rapido Captain</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {pendingMatches.length === 0 && assignedTasks.length === 0 && searchingRequests.length === 0 && networkActiveTasks.length === 0 && (
          <div className="flex-1 flex items-center justify-center p-8 py-20">
            <div className="text-center">
              <div className="text-6xl mb-4 grayscale opacity-20">📦</div>
              <p className="font-black text-gray-500 text-xs uppercase tracking-[0.3em]">Operational Silence</p>
              <p className="text-[10px] text-gray-600 mt-2 font-bold">Awaiting dispatch requests...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


