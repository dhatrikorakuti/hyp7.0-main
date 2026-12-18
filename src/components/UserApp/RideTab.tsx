// RideTab: Ride booking interface
// Allows selection of pickup/drop locations and ride options

import React, { useState } from 'react';
import { useAppState } from '@/lib/AppStateContext';
import { commonLocations } from '@/lib/sampleData';

export default function RideTab() {
  const { submitRequest } = useAppState();
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropLocation, setDropLocation] = useState('');
  const [rideOption, setRideOption] = useState<'instant' | 'flexible'>('instant');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!pickupLocation || !dropLocation) {
      alert('Please select pickup and drop locations');
      return;
    }

    if (pickupLocation === dropLocation) {
      alert('Pickup and drop locations must be different');
      return;
    }

    const pickup = commonLocations.find((l) => l.name === pickupLocation);
    const drop = commonLocations.find((l) => l.name === dropLocation);

    if (!pickup || !drop) return;

    const wantsDiscount = rideOption === 'flexible';
    const flexBufferMins = wantsDiscount ? 8 : 0;
    const baseEta = 12;
    const basePrice = 80;

    const request = {
      id: `ride-${Date.now()}`,
      type: 'ride' as const,
      pickupCoords: pickup.coords,
      dropCoords: drop.coords,
      baseEtaMinutes: baseEta,
      basePrice: basePrice,
      wantsDiscount,
      flexBufferMins,
    };

    submitRequest(request);

    // Reset form
    setPickupLocation('');
    setDropLocation('');
    setRideOption('instant');
  };

  return (
    <div className="py-2">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Pickup location */}
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">
            Pick-up Origin
          </label>
          <select
            value={pickupLocation}
            onChange={(e) => setPickupLocation(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl p-3.5 text-sm text-white focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
          >
            <option value="">Select starting point...</option>
            {commonLocations.map((loc) => (
              <option key={loc.name} value={loc.name} className="p-2">
                📍 {loc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Drop location */}
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">
            Terminal Destination
          </label>
          <select
            value={dropLocation}
            onChange={(e) => setDropLocation(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl p-3.5 text-sm text-white focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
          >
            <option value="">Select destination...</option>
            {commonLocations.map((loc) => (
              <option key={loc.name} value={loc.name} className="p-2">
                🏁 {loc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Ride option */}
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">
            Transit Protocol
          </label>
          <div className="grid grid-cols-1 gap-3">
            <label className={`flex items-center p-4 rounded-2xl border-2 transition-all cursor-pointer ${rideOption === 'instant' ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/5 bg-white/5 hover:border-white/10'}`}>
              <input
                type="radio"
                name="rideOption"
                value="instant"
                checked={rideOption === 'instant'}
                onChange={(e) => setRideOption(e.target.value as 'instant' | 'flexible')}
                className="hidden"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚡</span>
                  <span className={`font-black uppercase tracking-tighter text-xs ${rideOption === 'instant' ? 'text-emerald-400' : 'text-slate-300'}`}>Direct Express</span>
                </div>
                <p className="text-[10px] font-bold text-slate-500 mt-1">Standard fare, zero latency dispatch.</p>
              </div>
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${rideOption === 'instant' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-700'}`}>
                {rideOption === 'instant' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
              </div>
            </label>

            <label className={`flex items-center p-4 rounded-2xl border-2 transition-all cursor-pointer ${rideOption === 'flexible' ? 'border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_rgba(16,185,129,0.1)]' : 'border-white/5 bg-white/5 hover:border-white/10'}`}>
              <input
                type="radio"
                name="rideOption"
                value="flexible"
                checked={rideOption === 'flexible'}
                onChange={(e) => setRideOption(e.target.value as 'instant' | 'flexible')}
                className="hidden"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">💰</span>
                  <span className={`font-black uppercase tracking-tighter text-xs ${rideOption === 'flexible' ? 'text-emerald-400' : 'text-slate-300'}`}>Sustainable Saver</span>
                </div>
                <p className="text-[10px] font-bold text-slate-500 mt-1">10% Reduction • Multi-hop orchestration.</p>
              </div>
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${rideOption === 'flexible' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-700'}`}>
                {rideOption === 'flexible' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
              </div>
            </label>
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          className="w-full bg-emerald-500 text-slate-950 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-400 transition-all shadow-xl active:scale-95 animate-glow"
        >
          Initiate Transit
        </button>
      </form>

      {/* Info card */}
      <div className="mt-8 p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
        <p className="text-[10px] font-bold text-blue-400/80 leading-relaxed text-center">
          <span className="text-lg mr-2 inline-block animate-bounce">💡</span>
          PRO TIP: Shared <span className="text-blue-300">Sustainable Saver</span> routes contribute to lower urban congestion and carbon impact!
        </p>
      </div>
    </div>
  );
}

