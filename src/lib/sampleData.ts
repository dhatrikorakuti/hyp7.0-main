// Sample data for Mumbai city with realistic coordinates
// All coordinates are [latitude, longitude]

export interface Rider {
  id: string;
  type: 'blinkit' | 'rapido' | 'hybrid';
  currentCoords: [number, number];
  status: 'idle' | 'onTask';
  capacity: number;
  earningsRate: number;
  name: string;
}

export interface Store {
  id: string;
  name: string;
  coords: [number, number];
  type: 'grocery' | 'restaurant';
}

export interface PresetRequest {
  id: string;
  type: 'order' | 'ride';
  pickupCoords: [number, number];
  dropCoords: [number, number];
  baseEtaMinutes: number;
  basePrice: number;
  wantsDiscount: boolean;
  flexBufferMins: number;
  storeName?: string;
}

export const sampleRiders: Rider[] = [
  {
    id: 'r1',
    type: 'hybrid',
    name: 'Rajesh Kumar',
    currentCoords: [19.075983, 72.877655], // Dadar area
    status: 'idle',
    capacity: 1,
    earningsRate: 1.2,
  },
  {
    id: 'r2',
    type: 'blinkit',
    name: 'Amit Sharma',
    currentCoords: [19.082197, 72.881208], // Matunga area
    status: 'idle',
    capacity: 1,
    earningsRate: 1.0,
  },
  {
    id: 'r3',
    type: 'rapido',
    name: 'Vikram Singh',
    currentCoords: [19.070000, 72.900000], // Kurla area
    status: 'idle',
    capacity: 1,
    earningsRate: 1.1,
  },
  {
    id: 'r4',
    type: 'hybrid',
    name: 'Priya Patel',
    currentCoords: [19.088000, 72.883000], // Sion area
    status: 'idle',
    capacity: 1,
    earningsRate: 1.3,
  },
  {
    id: 'r5',
    type: 'blinkit',
    name: 'Mohammed Ali',
    currentCoords: [19.073000, 72.885000], // Wadala area
    status: 'idle',
    capacity: 1,
    earningsRate: 1.0,
  },
];

export const sampleStores: Store[] = [
  {
    id: 's1',
    name: 'Neighborhood Store A',
    coords: [19.076000, 72.878000],
    type: 'grocery',
  },
  {
    id: 's2',
    name: 'Quick Mart',
    coords: [19.083000, 72.881500],
    type: 'grocery',
  },
  {
    id: 's3',
    name: 'Fresh Bazaar',
    coords: [19.071500, 72.879500],
    type: 'grocery',
  },
  {
    id: 'r101',
    name: 'Tasty Bites',
    coords: [19.072500, 72.879500],
    type: 'restaurant',
  },
  {
    id: 'r102',
    name: 'Hot Eats',
    coords: [19.078000, 72.882000],
    type: 'restaurant',
  },
  {
    id: 'r103',
    name: 'Spice Kitchen',
    coords: [19.085000, 72.883500],
    type: 'restaurant',
  },
  {
    id: 'r104',
    name: 'Pizza Palace',
    coords: [19.074000, 72.881000],
    type: 'restaurant',
  },
];

// Common pickup/drop locations in Mumbai
export const commonLocations = [
  { name: 'Dadar Station', coords: [19.075983, 72.877655] as [number, number] },
  { name: 'Matunga Market', coords: [19.082197, 72.881208] as [number, number] },
  { name: 'Wadala Bridge', coords: [19.073000, 72.885000] as [number, number] },
  { name: 'Sion Circle', coords: [19.088000, 72.883000] as [number, number] },
  { name: 'Kurla West', coords: [19.070000, 72.900000] as [number, number] },
  { name: 'Parel Office', coords: [19.078500, 72.880500] as [number, number] },
  { name: 'Mahim Junction', coords: [19.075000, 72.879000] as [number, number] },
  { name: 'BKC Complex', coords: [19.088000, 72.885000] as [number, number] },
  { name: 'Dharavi Main', coords: [19.076500, 72.884000] as [number, number] },
  { name: 'Chembur Colony', coords: [19.063000, 72.895000] as [number, number] },
  { name: 'Ghatkopar Link', coords: [19.086000, 72.908000] as [number, number] },
  { name: 'Vikhroli Park', coords: [19.095000, 72.920000] as [number, number] },
];

// Preset scenarios for testing
export const presetScenarios = {
  scenarioA: {
    name: 'Scenario A: Should Match (≥70% overlap)',
    description: 'Order + Ride with high route overlap',
    requests: [
      {
        id: 'req1',
        type: 'order' as const,
        pickupCoords: [19.076000, 72.878000] as [number, number], // Store A
        dropCoords: [19.078500, 72.880500] as [number, number], // Parel Office
        baseEtaMinutes: 15,
        basePrice: 150,
        wantsDiscount: true,
        flexBufferMins: 15,
        storeName: 'Neighborhood Store A',
      },
      {
        id: 'req2',
        type: 'ride' as const,
        pickupCoords: [19.075000, 72.879000] as [number, number], // Mahim Junction
        dropCoords: [19.088000, 72.885000] as [number, number], // BKC Complex
        baseEtaMinutes: 12,
        basePrice: 80,
        wantsDiscount: true,
        flexBufferMins: 8,
      },
    ],
  },
  scenarioB: {
    name: 'Scenario B: No Match (<70% overlap)',
    description: 'Order + Ride with distant routes',
    requests: [
      {
        id: 'req3',
        type: 'order' as const,
        pickupCoords: [19.083000, 72.881500] as [number, number], // Quick Mart
        dropCoords: [19.088000, 72.883000] as [number, number], // Sion Circle
        baseEtaMinutes: 12,
        basePrice: 120,
        wantsDiscount: true,
        flexBufferMins: 12,
        storeName: 'Quick Mart',
      },
      {
        id: 'req4',
        type: 'ride' as const,
        pickupCoords: [19.063000, 72.895000] as [number, number], // Chembur Colony
        dropCoords: [19.095000, 72.920000] as [number, number], // Vikhroli Park
        baseEtaMinutes: 20,
        basePrice: 120,
        wantsDiscount: true,
        flexBufferMins: 10,
      },
    ],
  },
  scenarioC: {
    name: 'Scenario C: Driver Rejects',
    description: 'Match found but driver rejects, fallback to next',
    requests: [
      {
        id: 'req5',
        type: 'order' as const,
        pickupCoords: [19.072500, 72.879500] as [number, number], // Tasty Bites
        dropCoords: [19.076500, 72.884000] as [number, number], // Dharavi Main
        baseEtaMinutes: 14,
        basePrice: 140,
        wantsDiscount: true,
        flexBufferMins: 14,
        storeName: 'Tasty Bites',
      },
      {
        id: 'req6',
        type: 'ride' as const,
        pickupCoords: [19.073000, 72.885000] as [number, number], // Wadala Bridge
        dropCoords: [19.082197, 72.881208] as [number, number], // Matunga Market
        baseEtaMinutes: 10,
        basePrice: 70,
        wantsDiscount: true,
        flexBufferMins: 7,
      },
    ],
  },
  scenarioD: {
    name: 'Scenario D: User Cancels After Match',
    description: 'Match assigned but user cancels, reassign remaining',
    requests: [
      {
        id: 'req7',
        type: 'order' as const,
        pickupCoords: [19.078000, 72.882000] as [number, number], // Hot Eats
        dropCoords: [19.086000, 72.908000] as [number, number], // Ghatkopar Link
        baseEtaMinutes: 18,
        basePrice: 160,
        wantsDiscount: true,
        flexBufferMins: 15,
        storeName: 'Hot Eats',
      },
      {
        id: 'req8',
        type: 'ride' as const,
        pickupCoords: [19.075983, 72.877655] as [number, number], // Dadar Station
        dropCoords: [19.088000, 72.883000] as [number, number], // Sion Circle
        baseEtaMinutes: 11,
        basePrice: 75,
        wantsDiscount: true,
        flexBufferMins: 8,
      },
    ],
  },
};
