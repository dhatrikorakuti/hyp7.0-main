# 🔧 API Reference - Matching Engine

Complete reference for the matching algorithm and helper functions.

---

## Core Functions

### `haversine(coord1, coord2)`

Calculate the great-circle distance between two points on Earth using the Haversine formula.

**Parameters:**
- `coord1`: `[number, number]` - First coordinate as `[latitude, longitude]`
- `coord2`: `[number, number]` - Second coordinate as `[latitude, longitude]`

**Returns:** `number` - Distance in kilometers

**Example:**
```typescript
const distance = haversine([19.075983, 72.877655], [19.082197, 72.881208]);
// Returns: ~0.85 km
```

**Formula:**
```
a = sin²(Δlat/2) + cos(lat1) × cos(lat2) × sin²(Δlon/2)
c = 2 × atan2(√a, √(1-a))
distance = R × c  (where R = 6371 km)
```

---

### `computeOverlapPercent(rider, rideReq, deliveryReq)`

Compute route overlap percentage and metrics for combining a ride and delivery request.

**Parameters:**
- `rider`: `Rider` - Rider object with current location
- `rideReq`: `UserRequest` - Ride request (type: 'ride')
- `deliveryReq`: `UserRequest` - Delivery request (type: 'order')

**Returns:** `Object`
```typescript
{
  overlapPercent: number;      // 0-100, percentage of route overlap
  extraDetourMins: number;     // Additional time in minutes
  bestSeq: [number, number][]; // Optimal route sequence
  additionalDistance: number;  // Extra km traveled vs. separate tasks
}
```

**Example:**
```typescript
const metrics = computeOverlapPercent(
  { id: 'r1', currentCoords: [19.075, 72.877], ... },
  { type: 'ride', pickupCoords: [19.076, 72.878], dropCoords: [19.088, 72.885], ... },
  { type: 'order', pickupCoords: [19.077, 72.879], dropCoords: [19.086, 72.883], ... }
);
// Returns: { overlapPercent: 78.5, extraDetourMins: 3.2, ... }
```

**Algorithm:**
1. Calculate individual task distances
2. Evaluate 3 possible sequences:
   - Seq A: Ride first, then delivery
   - Seq B: Delivery first, then ride
   - Seq C: Mixed (pickup both, drop both)
3. Find shortest sequence
4. Calculate additional distance vs. doing separately
5. Compute overlap: `(1 - additional / total) × 100`
6. Calculate extra time: `(additional / 30 km/h) × 60 min`

---

### `findMatchCandidate(rideReq, deliveryReq, availableRiders)`

Find the best rider to handle both requests as a dual task.

**Parameters:**
- `rideReq`: `UserRequest` - Ride request
- `deliveryReq`: `UserRequest` - Delivery request
- `availableRiders`: `Rider[]` - Array of idle riders

**Returns:** `MatchCandidate | null`

**Eligibility Criteria:**
1. Both requests must have `wantsDiscount = true`
2. Overlap percentage ≥ 70%
3. Extra detour ≤ combined flex buffer
4. Rider status = 'idle'

**Scoring Formula:**
```typescript
score = overlapPercent × 2 - extraDetourMins × 3 + rider.earningsRate × 10
```

**Example:**
```typescript
const match = findMatchCandidate(rideReq, deliveryReq, riders);
if (match) {
  console.log(`Match found: ${match.overlapPercent}% overlap`);
  console.log(`Rider: ${match.rider.name}`);
  console.log(`Incentive: ₹${match.riderIncentive}`);
}
```

---

### `attemptMatching(newRequest, openRequests, availableRiders)`

Attempt to match a new request with existing open requests.

**Parameters:**
- `newRequest`: `UserRequest` - Newly created request
- `openRequests`: `UserRequest[]` - Unmatched requests in system
- `availableRiders`: `Rider[]` - Idle riders

**Returns:** `MatchCandidate | null`

**Logic:**
1. Find complementary request type (ride needs order, order needs ride)
2. For each complementary request:
   - Try to find a match using `findMatchCandidate()`
   - Return first successful match
3. Return null if no matches found

**Example:**
```typescript
const match = attemptMatching(
  newRideRequest,
  [existingOrderReq1, existingOrderReq2],
  availableRiders
);
```

---

### `findNearestSingleRider(request, availableRiders)`

Find nearest rider for single-task assignment (fallback when no dual match).

**Parameters:**
- `request`: `UserRequest` - User request to assign
- `availableRiders`: `Rider[]` - Idle riders

**Returns:** `Rider | null`

**Compatibility Rules:**
- Order requests: Can use 'blinkit' or 'hybrid' riders (NOT 'rapido')
- Ride requests: Can use 'rapido' or 'hybrid' riders (NOT 'blinkit')

**Example:**
```typescript
const rider = findNearestSingleRider(orderRequest, riders);
if (rider) {
  console.log(`Assigned to ${rider.name} (${rider.type})`);
}
```

---

## Helper Functions

### `routeDistance(sequenceOfCoords)`

Calculate total distance for a sequence of coordinates.

**Parameters:**
- `sequenceOfCoords`: `[number, number][]` - Array of coordinates

**Returns:** `number` - Total distance in kilometers

**Example:**
```typescript
const route = [
  [19.075, 72.877],
  [19.076, 72.878],
  [19.088, 72.885]
];
const totalDist = routeDistance(route);
// Returns: sum of distances between consecutive points
```

---

### `calculateUserDiscount(request, extraDetourMins)`

Calculate discount amount for user based on request type.

**Parameters:**
- `request`: `UserRequest` - User request
- `extraDetourMins`: `number` - Extra time added (not currently used in calculation)

**Returns:** `number` - Discount amount in currency

**Discount Rates:**
- Order: 15% of base price
- Ride: 10% of base price

**Example:**
```typescript
const discount = calculateUserDiscount(
  { type: 'order', basePrice: 150, wantsDiscount: true },
  3.5
);
// Returns: 22.5 (15% of 150)
```

---

### `calculateRiderIncentive(rider, overlapPercent)`

Calculate incentive bonus for rider taking dual task.

**Parameters:**
- `rider`: `Rider` - Rider object
- `overlapPercent`: `number` - Route overlap percentage

**Returns:** `number` - Incentive amount in currency

**Formula:**
```typescript
baseIncentive = 40
bonusForDual = 15
overlapBonus = floor((overlapPercent - 70) / 5) × 2
total = baseIncentive + bonusForDual + overlapBonus
```

**Example:**
```typescript
const incentive = calculateRiderIncentive(rider, 82);
// Returns: 40 + 15 + floor((82-70)/5)×2 = 40 + 15 + 4 = 59
```

---

## State Management Actions

### `ADD_REQUEST`

Add a new user request to the system.

**Payload:**
```typescript
{
  type: 'ADD_REQUEST',
  payload: UserRequest
}
```

**Effect:**
- Adds request to state with status 'searching'
- Triggers auto-matching after 4 seconds
- Logs creation event

---

### `MATCH_REQUESTS`

Assign dual match to requests and rider.

**Payload:**
```typescript
{
  type: 'MATCH_REQUESTS',
  payload: MatchCandidate
}
```

**Effect:**
- Updates both requests to status 'matched'
- Calculates and applies discounts
- Stores match in pendingMatches Map
- Logs match details with overlap %

---

### `ASSIGN_RIDER`

Assign single rider to single request (fallback).

**Payload:**
```typescript
{
  type: 'ASSIGN_RIDER',
  payload: {
    requestId: string,
    riderId: string
  }
}
```

**Effect:**
- Updates request status to 'proceeding'
- No discount applied
- Logs single-task assignment

---

### `RIDER_ACCEPT`

Rider accepts dual task assignment.

**Payload:**
```typescript
{
  type: 'RIDER_ACCEPT',
  payload: {
    riderId: string,
    requestIds: string[]
  }
}
```

**Effect:**
- Changes rider status to 'onTask'
- Removes match from pendingMatches
- Logs acceptance

---

### `RIDER_REJECT`

Rider rejects dual task assignment.

**Payload:**
```typescript
{
  type: 'RIDER_REJECT',
  payload: {
    riderId: string,
    requestIds: string[]
  }
}
```

**Effect:**
- Resets requests to 'searching' status
- Clears assignment data
- Removes match from pendingMatches
- Triggers re-matching attempt
- Logs rejection

---

### `CANCEL_REQUEST`

User cancels a request.

**Payload:**
```typescript
{
  type: 'CANCEL_REQUEST',
  payload: {
    requestId: string
  }
}
```

**Effect:**
- Sets request status to 'cancelled'
- If matched, resets partner request to 'searching'
- Frees up assigned rider
- Logs cancellation and reassignment

---

## Constants & Configuration

### Matching Thresholds

```typescript
const OVERLAP_THRESHOLD = 70;  // Minimum overlap % required
const SEARCH_WINDOW_MS = 4000; // Time to wait for matches (ms)
const AVG_SPEED_KMPH = 30;     // Average speed for time calculations
```

### Discount Rates

```typescript
const ORDER_DISCOUNT_RATE = 0.15;  // 15% off orders
const RIDE_DISCOUNT_RATE = 0.10;   // 10% off rides
```

### Incentive Structure

```typescript
const BASE_INCENTIVE = 40;         // Base ₹40
const DUAL_TASK_BONUS = 15;        // Additional ₹15
const OVERLAP_BONUS_PER_5PCT = 2;  // ₹2 per 5% above 70%
```

### Flex Time Buffers

```typescript
const ORDER_FLEX_BUFFER = 10-15;   // Minutes
const RIDE_FLEX_BUFFER = 5-10;     // Minutes
```

---

## Type Definitions

### UserRequest

```typescript
interface UserRequest {
  id: string;
  type: 'order' | 'ride';
  pickupCoords: [number, number];
  dropCoords: [number, number];
  createdAt: number;
  baseEtaMinutes: number;
  basePrice: number;
  wantsDiscount: boolean;
  flexBufferMins: number;
  storeName?: string;
  status?: 'searching' | 'matched' | 'proceeding' | 'completed' | 'cancelled';
  assignedRiderId?: string;
  matchedWithRequestId?: string;
  finalPrice?: number;
  finalEta?: number;
  overlapPercent?: number;
}
```

### Rider

```typescript
interface Rider {
  id: string;
  type: 'blinkit' | 'rapido' | 'hybrid';
  currentCoords: [number, number];
  status: 'idle' | 'onTask';
  capacity: number;
  earningsRate: number;
  name: string;
}
```

### MatchCandidate

```typescript
interface MatchCandidate {
  rider: Rider;
  userRequests: UserRequest[];
  overlapPercent: number;
  extraDetourMins: number;
  estimatedCompletionTime: number;
  bestSequence: [number, number][];
  additionalDistance: number;
  riderIncentive: number;
  score: number;
}
```

---

## Usage Examples

### Complete Matching Flow

```typescript
// 1. User creates flexible order
const orderReq: UserRequest = {
  id: 'ord-123',
  type: 'order',
  pickupCoords: [19.076, 72.878],
  dropCoords: [19.088, 72.885],
  baseEtaMinutes: 15,
  basePrice: 150,
  wantsDiscount: true,
  flexBufferMins: 15,
  createdAt: Date.now()
};

// 2. User creates flexible ride
const rideReq: UserRequest = {
  id: 'ride-456',
  type: 'ride',
  pickupCoords: [19.075, 72.879],
  dropCoords: [19.090, 72.886],
  baseEtaMinutes: 12,
  basePrice: 80,
  wantsDiscount: true,
  flexBufferMins: 8,
  createdAt: Date.now()
};

// 3. System attempts matching
const availableRiders = riders.filter(r => r.status === 'idle');
const match = findMatchCandidate(rideReq, orderReq, availableRiders);

// 4. If match found
if (match && match.overlapPercent >= 70) {
  // Apply discounts
  orderReq.finalPrice = orderReq.basePrice * 0.85; // 15% off
  rideReq.finalPrice = rideReq.basePrice * 0.90;   // 10% off
  
  // Update ETAs
  orderReq.finalEta = orderReq.baseEtaMinutes + match.extraDetourMins;
  rideReq.finalEta = rideReq.baseEtaMinutes + match.extraDetourMins;
  
  // Show to driver
  console.log(`Dual task for ${match.rider.name}`);
  console.log(`Overlap: ${match.overlapPercent.toFixed(1)}%`);
  console.log(`Incentive: ₹${match.riderIncentive}`);
}
```

---

## Performance Considerations

### Time Complexity
- `haversine()`: O(1)
- `routeDistance()`: O(n) where n = number of points
- `computeOverlapPercent()`: O(1) - evaluates 3 fixed sequences
- `findMatchCandidate()`: O(r) where r = number of riders
- `attemptMatching()`: O(r × m) where r = riders, m = open requests

### Optimization Tips
1. Filter riders by type before matching (reduces search space)
2. Cache distance calculations if coordinates don't change
3. Limit open requests to recent ones (e.g., last 10 minutes)
4. Use spatial indexing for large-scale deployment

---

## Error Handling

All functions handle edge cases gracefully:

- **Invalid coordinates**: Returns 0 or Infinity (check before use)
- **Empty arrays**: Returns null or 0
- **No eligible riders**: Returns null
- **Negative distances**: Clamped to 0
- **Overlap > 100%**: Clamped to 100

---

## Testing Utilities

### Mock Data Generators

```typescript
// Generate random request
function createMockRequest(type: 'order' | 'ride'): UserRequest {
  return {
    id: `${type}-${Date.now()}`,
    type,
    pickupCoords: randomMumbaiCoord(),
    dropCoords: randomMumbaiCoord(),
    baseEtaMinutes: 10 + Math.random() * 15,
    basePrice: 50 + Math.random() * 150,
    wantsDiscount: Math.random() > 0.5,
    flexBufferMins: type === 'order' ? 12 : 8,
    createdAt: Date.now()
  };
}

// Generate random Mumbai coordinate
function randomMumbaiCoord(): [number, number] {
  const lat = 19.05 + Math.random() * 0.05;
  const lon = 72.87 + Math.random() * 0.06;
  return [lat, lon];
}
```

---

**Last Updated**: Project completion
**Version**: 1.0.0
**Maintainer**: Development Team
