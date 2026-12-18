// Matching Engine: Core algorithm for route overlap calculation and dual-task assignment
// Uses Haversine formula for distance calculation between coordinates

import { Rider } from './sampleData';

export interface UserRequest {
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

export interface MatchCandidate {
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

// Helper: Convert degrees to radians
function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Haversine formula: Calculate distance between two coordinates in kilometers
 * @param coord1 [latitude, longitude]
 * @param coord2 [latitude, longitude]
 * @returns Distance in kilometers
 */
export function haversine(
  coord1: [number, number],
  coord2: [number, number]
): number {
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;
  const R = 6371; // Earth radius in km

  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

/**
 * Calculate total route distance for a sequence of coordinates
 * @param sequenceOfCoords Array of [lat, lon] coordinates
 * @returns Total distance in kilometers
 */
function routeDistance(sequenceOfCoords: [number, number][]): number {
  let total = 0;
  for (let i = 0; i < sequenceOfCoords.length - 1; i++) {
    total += haversine(sequenceOfCoords[i], sequenceOfCoords[i + 1]);
  }
  return total;
}

/**
 * Compute overlap percentage and extra detour time for combining two requests
 * @param rider Current rider with location
 * @param rideReq Ride request (passenger)
 * @param deliveryReq Delivery request (order)
 * @returns Overlap metrics including percentage, detour time, and best sequence
 */
export function computeOverlapPercent(
  rider: Rider,
  rideReq: UserRequest,
  deliveryReq: UserRequest
): {
  overlapPercent: number;
  extraDetourMins: number;
  bestSeq: [number, number][];
  additionalDistance: number;
} {
  // Calculate individual task distances
  const rideDist = routeDistance([rideReq.pickupCoords, rideReq.dropCoords]);
  const deliveryDist = routeDistance([
    deliveryReq.pickupCoords,
    deliveryReq.dropCoords,
  ]);

  // Compute three possible sequences for combining tasks
  // Sequence A: Ride first, then delivery
  const seqA: [number, number][] = [
    rider.currentCoords,
    rideReq.pickupCoords,
    rideReq.dropCoords,
    deliveryReq.pickupCoords,
    deliveryReq.dropCoords,
  ];
  const seqADist = routeDistance(seqA);

  // Sequence B: Delivery first, then ride
  const seqB: [number, number][] = [
    rider.currentCoords,
    deliveryReq.pickupCoords,
    deliveryReq.dropCoords,
    rideReq.pickupCoords,
    rideReq.dropCoords,
  ];
  const seqBDist = routeDistance(seqB);

  // Sequence C: Mixed - pickup ride, pickup delivery, drop both
  const seqC: [number, number][] = [
    rider.currentCoords,
    rideReq.pickupCoords,
    deliveryReq.pickupCoords,
    deliveryReq.dropCoords,
    rideReq.dropCoords,
  ];
  const seqCDist = routeDistance(seqC);

  // Find best (shortest) sequence
  let bestSeq: [number, number][];
  let bestSeqDist: number;

  if (seqADist <= seqBDist && seqADist <= seqCDist) {
    bestSeq = seqA;
    bestSeqDist = seqADist;
  } else if (seqBDist <= seqCDist) {
    bestSeq = seqB;
    bestSeqDist = seqBDist;
  } else {
    bestSeq = seqC;
    bestSeqDist = seqCDist;
  }

  // Calculate single-task total (if done separately)
  const singleTaskRide = routeDistance([
    rider.currentCoords,
    rideReq.pickupCoords,
    rideReq.dropCoords,
  ]);
  const singleTaskDelivery = routeDistance([
    rider.currentCoords,
    deliveryReq.pickupCoords,
    deliveryReq.dropCoords,
  ]);
  const singleTaskSum = singleTaskRide + singleTaskDelivery;

  // Additional distance = extra distance traveled when combining
  const additionalDistance = Math.max(0, bestSeqDist - singleTaskSum);

  // Calculate overlap percentage
  const denom = Math.max(0.001, rideDist + deliveryDist);
  const overlap = 1 - additionalDistance / denom;
  const overlapPercent = Math.max(0, Math.min(1, overlap)) * 100;

  // Calculate extra detour time (assume average speed 30 km/h)
  const avgSpeedKmph = 30;
  const extraDetourMins = (additionalDistance / avgSpeedKmph) * 60;

  return { overlapPercent, extraDetourMins, bestSeq, additionalDistance };
}

/**
 * Calculate discount for user based on request type and detour time
 * @param request User request
 * @param extraDetourMins Extra time added due to dual task
 * @returns Discount amount in currency
 */
function calculateUserDiscount(
  request: UserRequest,
  extraDetourMins: number
): number {
  if (!request.wantsDiscount) return 0;

  // Flat discount rates
  if (request.type === 'order') {
    return request.basePrice * 0.15; // 15% discount for food/grocery
  } else {
    return request.basePrice * 0.1; // 10% discount for ride
  }
}

/**
 * Calculate rider incentive for taking dual task
 * @param rider Rider object
 * @param overlapPercent Route overlap percentage
 * @returns Incentive amount in currency
 */
function calculateRiderIncentive(rider: Rider, overlapPercent: number): number {
  const baseIncentive = 40; // Base ₹40
  const bonusForDual = 15; // Additional ₹15 for dual task
  const overlapBonus = Math.floor((overlapPercent - 70) / 5) * 2; // ₹2 per 5% above 70%

  return baseIncentive + bonusForDual + Math.max(0, overlapBonus);
}

/**
 * Main matching function: Find best rider for combining two requests
 * @param rideReq Ride request
 * @param deliveryReq Delivery request
 * @param availableRiders List of idle riders
 * @returns Best match candidate or null if no match found
 */
export function findMatchCandidate(
  rideReq: UserRequest,
  deliveryReq: UserRequest,
  availableRiders: Rider[]
): MatchCandidate | null {
  const OVERLAP_THRESHOLD = 70; // Minimum 70% overlap required
  const candidates: MatchCandidate[] = [];

  // Check eligibility: both must want discount
  if (!rideReq.wantsDiscount || !deliveryReq.wantsDiscount) {
    return null;
  }

  // Evaluate each available rider
  for (const rider of availableRiders) {
    if (rider.status !== 'idle') continue;

    // Compute overlap metrics
    const metrics = computeOverlapPercent(rider, rideReq, deliveryReq);

    // Check if overlap meets threshold
    if (metrics.overlapPercent < OVERLAP_THRESHOLD) continue;

    // Check if extra detour is within flex buffer limits
    const totalFlexBuffer = rideReq.flexBufferMins + deliveryReq.flexBufferMins;
    if (metrics.extraDetourMins > totalFlexBuffer) continue;

    // Calculate incentives and pricing
    const riderIncentive = calculateRiderIncentive(rider, metrics.overlapPercent);
    const rideDiscount = calculateUserDiscount(rideReq, metrics.extraDetourMins);
    const deliveryDiscount = calculateUserDiscount(
      deliveryReq,
      metrics.extraDetourMins
    );

    // Estimate completion time
    const avgSpeedKmph = 30;
    const totalDistance = routeDistance(metrics.bestSeq);
    const estimatedCompletionTime = (totalDistance / avgSpeedKmph) * 60; // minutes

    // Calculate score: prioritize high overlap, low detour, and rider earnings rate
    const score =
      metrics.overlapPercent * 2 -
      metrics.extraDetourMins * 3 +
      rider.earningsRate * 10;

    candidates.push({
      rider,
      userRequests: [rideReq, deliveryReq],
      overlapPercent: metrics.overlapPercent,
      extraDetourMins: metrics.extraDetourMins,
      estimatedCompletionTime,
      bestSequence: metrics.bestSeq,
      additionalDistance: metrics.additionalDistance,
      riderIncentive,
      score,
    });
  }

  // Return best candidate (highest score)
  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0];
}

/**
 * Attempt to match a new request with existing open requests
 * @param newRequest New user request
 * @param openRequests List of unmatched requests
 * @param availableRiders List of idle riders
 * @returns Match candidate or null
 */
export function attemptMatching(
  newRequest: UserRequest,
  openRequests: UserRequest[],
  availableRiders: Rider[]
): MatchCandidate | null {
  // Look for complementary request (ride needs delivery, delivery needs ride)
  const complementaryType = newRequest.type === 'ride' ? 'order' : 'ride';

  for (const openReq of openRequests) {
    if (openReq.type !== complementaryType) continue;
    if (openReq.status !== 'searching') continue;

    // Try to find a match
    let candidate: MatchCandidate | null;
    if (newRequest.type === 'ride') {
      candidate = findMatchCandidate(newRequest, openReq, availableRiders);
    } else {
      candidate = findMatchCandidate(openReq, newRequest, availableRiders);
    }

    if (candidate) {
      return candidate;
    }
  }

  return null;
}

/**
 * Find nearest single rider for a request (fallback when no dual match)
 * @param request User request
 * @param availableRiders List of idle riders
 * @returns Nearest rider or null
 */
export function findNearestSingleRider(
  request: UserRequest,
  availableRiders: Rider[]
): Rider | null {
  let nearestRider: Rider | null = null;
  let minDistance = Infinity;

  for (const rider of availableRiders) {
    if (rider.status !== 'idle') continue;

    // Check rider type compatibility
    if (request.type === 'order' && rider.type === 'rapido') continue;
    if (request.type === 'ride' && rider.type === 'blinkit') continue;

    const distance = haversine(rider.currentCoords, request.pickupCoords);
    if (distance < minDistance) {
      minDistance = distance;
      nearestRider = rider;
    }
  }

  return nearestRider;
}
