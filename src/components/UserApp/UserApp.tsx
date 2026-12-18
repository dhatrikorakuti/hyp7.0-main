// UserApp: Main user interface with Order and Ride tabs
// Allows users to place orders and book rides with discount options

import React, { useState } from 'react';
import OrderTab from './OrderTab';
import RideTab from './RideTab';
import RequestStatus from './RequestStatus';
import { useAppState } from '@/lib/AppStateContext';
import MapDynamic from '../Common/MapDynamic';

export default function UserApp() {
  const [activeTab, setActiveTab] = useState<'order' | 'ride'>('order');
  const { state } = useAppState();

  return (
    <div className="bg-[#0f172a] min-h-full">
      {/* Carbon Points Bar */}
      <div className="bg-[#0f172a]/95 border-b border-emerald-500/20 text-emerald-400 px-6 py-3 flex justify-between items-center backdrop-blur-md sticky top-0 z-[100]">
        <div className="flex items-center gap-2 text-[10px] font-black tracking-widest uppercase">
          <span className="text-lg">🌱</span>
          <span>Carbon Impact</span>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          <span className="text-sm font-black text-emerald-400">{state.carbonPoints.toLocaleString()}</span>
          <span className="text-[10px] font-bold opacity-60">PTS</span>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex p-2 bg-[#0f172a]/95 backdrop-blur-xl border-b border-white/5 sticky top-[53px] z-[100]">
        <button
          onClick={() => setActiveTab('order')}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'order'
            ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'
            : 'text-gray-400 hover:bg-white/5'
            }`}
        >
          <span className="text-lg">🛒</span> Order
        </button>
        <button
          onClick={() => setActiveTab('ride')}
          className={`flex-1 py-3 px-4 rounded-xl text-sm font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'ride'
            ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'
            : 'text-gray-400 hover:bg-white/5'
            }`}
        >
          <span className="text-lg">🚗</span> Ride
        </button>
      </div>

      <div className="p-4">
        <MapDynamic
          riders={state.riders}
          requests={state.requests}
          pendingMatches={state.pendingMatches}
          height="200px"
          className="rounded-2xl border-white/5 shadow-2xl"
        />
      </div>

      {/* Tab content */}
      <div className="px-4 pb-4">
        <div className="animate-fade-in">
          {activeTab === 'order' ? <OrderTab /> : <RideTab />}
        </div>
      </div>

      {/* Request status section */}
      <RequestStatus />
    </div>
  );
}

