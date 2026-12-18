// OrderTab: Food/Grocery ordering interface
// Allows selection of store/restaurant and delivery options

import React, { useState } from 'react';
import { useAppState } from '@/lib/AppStateContext';
import { sampleStores, commonLocations } from '@/lib/sampleData';

export default function OrderTab() {
  const { submitRequest } = useAppState();
  const [selectedStore, setSelectedStore] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<'instant' | 'flexible'>(
    'instant'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStore || !deliveryLocation) {
      alert('Please select store and delivery location');
      return;
    }

    const store = sampleStores.find((s) => s.id === selectedStore);
    const dropLocation = commonLocations.find((l) => l.name === deliveryLocation);

    if (!store || !dropLocation) return;

    const wantsDiscount = deliveryOption === 'flexible';
    const flexBufferMins = wantsDiscount ? (store.type === 'restaurant' ? 15 : 12) : 0;
    const baseEta = store.type === 'restaurant' ? 25 : 20;
    const basePrice = store.type === 'restaurant' ? 150 : 120;

    const request = {
      id: `ord-${Date.now()}`,
      type: 'order' as const,
      pickupCoords: store.coords,
      dropCoords: dropLocation.coords,
      baseEtaMinutes: baseEta,
      basePrice: basePrice,
      wantsDiscount,
      flexBufferMins,
      storeName: store.name,
    };

    submitRequest(request);

    // Reset form
    setSelectedStore('');
    setDeliveryLocation('');
    setDeliveryOption('instant');
  };

  const restaurants = sampleStores.filter((s) => s.type === 'restaurant');
  const groceryStores = sampleStores.filter((s) => s.type === 'grocery');

  return (
    <div className="py-2">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Store selection */}
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">
            Establishment
          </label>
          <select
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl p-3.5 text-sm text-white focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
          >
            <option value="">Select a vendor...</option>
            <optgroup label="🍔 Restaurants" className="bg-slate-900">
              {restaurants.map((store) => (
                <option key={store.id} value={store.id} className="p-2">
                  {store.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="🛒 Grocery Stores" className="bg-slate-900">
              {groceryStores.map((store) => (
                <option key={store.id} value={store.id} className="p-2">
                  {store.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Delivery location */}
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">
            Destination
          </label>
          <select
            value={deliveryLocation}
            onChange={(e) => setDeliveryLocation(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl p-3.5 text-sm text-white focus:ring-2 focus:ring-emerald-500/50 transition-all outline-none"
          >
            <option value="">Select location...</option>
            {commonLocations.map((loc) => (
              <option key={loc.name} value={loc.name} className="p-2">
                📍 {loc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Delivery option */}
        <div>
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 px-1">
            Service Priority
          </label>
          <div className="grid grid-cols-1 gap-3">
            <label className={`flex items-center p-4 rounded-2xl border-2 transition-all cursor-pointer ${deliveryOption === 'instant' ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-white/5 bg-white/5 hover:border-white/10'}`}>
              <input
                type="radio"
                name="deliveryOption"
                value="instant"
                checked={deliveryOption === 'instant'}
                onChange={(e) => setDeliveryOption(e.target.value as 'instant' | 'flexible')}
                className="hidden"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">⚡</span>
                  <span className={`font-black uppercase tracking-tighter text-xs ${deliveryOption === 'instant' ? 'text-emerald-400' : 'text-slate-300'}`}>Instant Priority</span>
                </div>
                <p className="text-[10px] font-bold text-slate-500 mt-1">Direct dispatch, standard rates apply.</p>
              </div>
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${deliveryOption === 'instant' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-700'}`}>
                {deliveryOption === 'instant' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
              </div>
            </label>

            <label className={`flex items-center p-4 rounded-2xl border-2 transition-all cursor-pointer ${deliveryOption === 'flexible' ? 'border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_30px_rgba(16,185,129,0.1)]' : 'border-white/5 bg-white/5 hover:border-white/10'}`}>
              <input
                type="radio"
                name="deliveryOption"
                value="flexible"
                checked={deliveryOption === 'flexible'}
                onChange={(e) => setDeliveryOption(e.target.value as 'instant' | 'flexible')}
                className="hidden"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xl">💰</span>
                  <span className={`font-black uppercase tracking-tighter text-xs ${deliveryOption === 'flexible' ? 'text-emerald-400' : 'text-slate-300'}`}>Sustainable Mesh</span>
                </div>
                <p className="text-[10px] font-bold text-slate-500 mt-1">15% Discount • Optimized route sharing.</p>
              </div>
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${deliveryOption === 'flexible' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-700'}`}>
                {deliveryOption === 'flexible' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
              </div>
            </label>
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          className="w-full bg-emerald-500 text-slate-950 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-400 transition-all shadow-xl active:scale-95 animate-glow"
        >
          Initialize Order
        </button>
      </form>

      {/* Info card */}
      <div className="mt-8 p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
        <p className="text-[10px] font-bold text-blue-400/80 leading-relaxed text-center">
          <span className="text-lg mr-2 inline-block animate-bounce">💡</span>
          PRO TIP: Use <span className="text-blue-300">Sustainable Mesh</span> delivery to reduce carbon footprint and shared ride costs!
        </p>
      </div>
    </div>
  );
}

