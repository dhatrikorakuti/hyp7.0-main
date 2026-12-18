// Global State Management using React Context
// Manages all requests, riders, and matching logic

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Rider, sampleRiders } from './sampleData';
import {
  UserRequest,
  MatchCandidate,
  attemptMatching,
  findNearestSingleRider,
} from './matchingEngine';

// Action types
type Action =
  | { type: 'ADD_REQUEST'; payload: UserRequest }
  | { type: 'MATCH_REQUESTS'; payload: MatchCandidate }
  | { type: 'ASSIGN_RIDER'; payload: { requestId: string; riderId: string } }
  | {
    type: 'RIDER_ACCEPT';
    payload: { riderId: string; requestIds: string[] };
  }
  | { type: 'RIDER_REJECT'; payload: { riderId: string; requestIds: string[] } }
  | { type: 'COMPLETE_TASK'; payload: { requestId: string } }
  | { type: 'CANCEL_REQUEST'; payload: { requestId: string } }
  | {
    type: 'UPDATE_REQUEST_STATUS';
    payload: { requestId: string; status: UserRequest['status'] };
  }
  | { type: 'UPDATE_RIDER_STATUS'; payload: { riderId: string; status: Rider['status'] } }
  | { type: 'UPDATE_RIDER_COORDS'; payload: { riderId: string; coords: [number, number] } }
  | { type: 'ADD_LOG'; payload: string }
  | { type: 'SET_FOCUSED_APP'; payload: string | null }
  | { type: 'AWARD_POINTS'; payload: { points: number } }
  | { type: 'SYNC_STATE'; payload: Partial<AppState> }
  | { type: 'RESET_STATE' };

// State interface
interface AppState {
  requests: UserRequest[];
  riders: Rider[];
  logs: string[];
  pendingMatches: Map<string, MatchCandidate>;
  carbonPoints: number;
  focusedAppId: string | null;
}

// Initial state
const initialState: AppState = {
  requests: [],
  riders: sampleRiders.map((r) => ({ ...r })),
  logs: ['System initialized'],
  pendingMatches: new Map(),
  carbonPoints: 2450, // Start with some initial points
  focusedAppId: null,
};

// Reducer function
function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_REQUEST': {
      const newRequest = {
        ...action.payload,
        createdAt: Date.now(),
        status: 'searching' as const,
      };
      const newLog = `[${new Date().toLocaleTimeString()}] New ${newRequest.type} request ${newRequest.id} created`;
      return {
        ...state,
        requests: [...state.requests, newRequest],
        logs: [...state.logs, newLog].slice(-50),
      };
    }

    case 'MATCH_REQUESTS': {
      const match = action.payload;
      const [req1, req2] = match.userRequests;

      const updatedRequests = state.requests.map((req) => {
        if (req.id === req1.id || req.id === req2.id) {
          const discount =
            req.type === 'order'
              ? req.basePrice * 0.15
              : req.basePrice * 0.1;
          return {
            ...req,
            status: 'matched' as const,
            assignedRiderId: match.rider.id,
            matchedWithRequestId: req.id === req1.id ? req2.id : req1.id,
            finalPrice: req.basePrice - discount,
            finalEta: req.baseEtaMinutes + match.extraDetourMins,
            overlapPercent: match.overlapPercent,
          };
        }
        return req;
      });

      const newPendingMatches = new Map(state.pendingMatches);
      newPendingMatches.set(match.rider.id, match);

      const newLog = `[${new Date().toLocaleTimeString()}] DUAL MATCH! Rider ${match.rider.name} matched with ${req1.id} + ${req2.id}`;

      return {
        ...state,
        requests: updatedRequests,
        pendingMatches: newPendingMatches,
        logs: [...state.logs, newLog].slice(-50),
      };
    }

    case 'ASSIGN_RIDER': {
      const { requestId, riderId } = action.payload;
      const rider = state.riders.find((r) => r.id === riderId);

      const updatedRequests = state.requests.map((req) => {
        if (req.id === requestId) {
          return {
            ...req,
            status: 'proceeding' as const,
            assignedRiderId: riderId,
            finalPrice: req.basePrice,
            finalEta: req.baseEtaMinutes,
          };
        }
        return req;
      });

      const newLog = `[${new Date().toLocaleTimeString()}] Assigned: Rider ${rider?.name} → Request ${requestId}`;

      return {
        ...state,
        requests: updatedRequests,
        logs: [...state.logs, newLog].slice(-50),
      };
    }

    case 'RIDER_ACCEPT': {
      const { riderId, requestIds } = action.payload;
      const rider = state.riders.find((r) => r.id === riderId);

      const updatedRiders = state.riders.map((r) =>
        r.id === riderId ? { ...r, status: 'onTask' as const } : r
      );

      const updatedRequests = state.requests.map((req) =>
        requestIds.includes(req.id) ? { ...req, status: 'proceeding' as const } : req
      );

      const newPendingMatches = new Map(state.pendingMatches);
      newPendingMatches.delete(riderId);

      const newLog = `[${new Date().toLocaleTimeString()}] ✓ Rider ${rider?.name} ACCEPTED tasks`;

      return {
        ...state,
        riders: updatedRiders,
        requests: updatedRequests,
        pendingMatches: newPendingMatches,
        logs: [...state.logs, newLog].slice(-50),
      };
    }

    case 'RIDER_REJECT': {
      const { riderId, requestIds } = action.payload;
      const rider = state.riders.find((r) => r.id === riderId);

      const updatedRequests = state.requests.map((req) => {
        if (requestIds.includes(req.id)) {
          return {
            ...req,
            status: 'searching' as const,
            assignedRiderId: undefined,
            matchedWithRequestId: undefined,
            finalPrice: undefined,
            finalEta: undefined,
            overlapPercent: undefined,
          };
        }
        return req;
      });

      const newPendingMatches = new Map(state.pendingMatches);
      newPendingMatches.delete(riderId);

      const newLog = `[${new Date().toLocaleTimeString()}] ✗ Rider ${rider?.name} REJECTED tasks`;

      return {
        ...state,
        requests: updatedRequests,
        pendingMatches: newPendingMatches,
        logs: [...state.logs, newLog].slice(-50),
      };
    }

    case 'COMPLETE_TASK': {
      const { requestId } = action.payload;
      const request = state.requests.find((r) => r.id === requestId);

      const updatedRequests = state.requests.map((req) =>
        req.id === requestId ? { ...req, status: 'completed' as const } : req
      );

      const updatedRiders = state.riders.map((r) =>
        r.id === request?.assignedRiderId
          ? { ...r, status: 'idle' as const }
          : r
      );

      const pointsEarned = request?.overlapPercent ? 150 : 50;
      const newLog = `[${new Date().toLocaleTimeString()}] Request ${requestId} completed!`;

      return {
        ...state,
        requests: updatedRequests,
        riders: updatedRiders,
        carbonPoints: state.carbonPoints + pointsEarned,
        logs: [...state.logs, newLog].slice(-50),
      };
    }

    case 'SET_FOCUSED_APP': {
      return { ...state, focusedAppId: action.payload };
    }

    case 'AWARD_POINTS': {
      return { ...state, carbonPoints: state.carbonPoints + action.payload.points };
    }

    case 'CANCEL_REQUEST': {
      const { requestId } = action.payload;
      const request = state.requests.find((r) => r.id === requestId);

      const updatedRequests = state.requests.map((req) =>
        req.id === requestId ? { ...req, status: 'cancelled' as const } : req
      );

      // If matched with another request, reset that request too
      if (request?.matchedWithRequestId) {
        updatedRequests.forEach((req) => {
          if (req.id === request.matchedWithRequestId) {
            req.status = 'searching';
            req.assignedRiderId = undefined;
            req.matchedWithRequestId = undefined;
          }
        });
      }

      const newLog = `[${new Date().toLocaleTimeString()}] Request ${requestId} CANCELLED.`;

      return {
        ...state,
        requests: updatedRequests,
        logs: [...state.logs, newLog].slice(-50),
      };
    }

    case 'UPDATE_REQUEST_STATUS': {
      const { requestId, status } = action.payload;
      const updatedRequests = state.requests.map((req) =>
        req.id === requestId ? { ...req, status } : req
      );
      return { ...state, requests: updatedRequests };
    }

    case 'UPDATE_RIDER_STATUS': {
      const { riderId, status } = action.payload;
      const updatedRiders = state.riders.map((r) =>
        r.id === riderId ? { ...r, status } : r
      );
      return { ...state, riders: updatedRiders };
    }

    case 'UPDATE_RIDER_COORDS': {
      const { riderId, coords } = action.payload;
      return {
        ...state,
        riders: state.riders.map(r => r.id === riderId ? { ...r, currentCoords: coords } : r)
      };
    }

    case 'ADD_LOG': {
      return {
        ...state,
        logs: [...state.logs, `[${new Date().toLocaleTimeString()}] ${action.payload}`].slice(-50),
      };
    }

    case 'SYNC_STATE': {
      // For cross-device sync, we need to reconstruct the Map from the serialized array
      const payload = action.payload as any;
      const newState = { ...state, ...payload };

      if (payload.pendingMatches && Array.isArray(payload.pendingMatches)) {
        newState.pendingMatches = new Map(payload.pendingMatches);
      }

      return newState;
    }

    case 'RESET_STATE': {
      return {
        ...initialState,
        riders: sampleRiders.map((r) => ({ ...r })),
        logs: ['System reset'],
      };
    }

    default:
      return state;
  }
}

// Context
const AppStateContext = createContext<
  | {
    state: AppState;
    dispatch: React.Dispatch<Action>;
    submitRequest: (request: Omit<UserRequest, 'createdAt' | 'status'>) => void;
  }
  | undefined
>(undefined);

// Provider component
export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Auto-matching logic: runs when requests or riders change
  useEffect(() => {
    const searchingRequests = state.requests.filter(
      (r) => r.status === 'searching'
    );

    if (searchingRequests.length === 0) return;

    const timer = setTimeout(() => {
      // Process one request at a time to prevent race conditions in state updates
      const req = searchingRequests[0];

      const otherSearching = state.requests.filter(
        r => r.id !== req.id && r.status === 'searching'
      );
      const availableRiders = state.riders.filter(r => r.status === 'idle');

      // 1. Try to find a Sustainable Dual-Match
      const candidate = attemptMatching(req, otherSearching, availableRiders);

      if (candidate) {
        // Double check rider is still available and not already in a pending match
        if (!state.pendingMatches.has(candidate.rider.id)) {
          dispatch({ type: 'MATCH_REQUESTS', payload: candidate });
          return;
        }
      }

      // 2. Fallback to Single Assignment for Instant (Non-Sustainable) requests
      if (!req.wantsDiscount) {
        const nearestRider = findNearestSingleRider(req, availableRiders);
        if (nearestRider) {
          dispatch({
            type: 'ASSIGN_RIDER',
            payload: { requestId: req.id, riderId: nearestRider.id }
          });
        }
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [state.requests, state.riders, state.pendingMatches]);

  const submitRequest = (
    request: Omit<UserRequest, 'createdAt' | 'status'>
  ) => {
    dispatch({ type: 'ADD_REQUEST', payload: request as UserRequest });
  };

  // Movement simulation: Smoothly move riders along their bestSequence paths
  useEffect(() => {
    const intervalId = setInterval(() => {
      state.riders.forEach(rider => {
        if (rider.status !== 'onTask') return;

        const match = state.pendingMatches.get(rider.id);
        if (!match) return;

        const currentPos = rider.currentCoords;
        const nextTarget = match.bestSequence.find((coord: [number, number]) =>
          Math.abs(coord[0] - currentPos[0]) > 0.0001 || Math.abs(coord[1] - currentPos[1]) > 0.0001
        );

        if (nextTarget) {
          // Move 10% toward target every 1s
          const newLat = currentPos[0] + (nextTarget[0] - currentPos[0]) * 0.1;
          const newLon = currentPos[1] + (nextTarget[1] - currentPos[1]) * 0.1;

          dispatch({
            type: 'UPDATE_RIDER_COORDS',
            payload: { riderId: rider.id, coords: [newLat, newLon] }
          });
        }
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [state.riders, state.pendingMatches]);

  /* 
  // State synchronization loop - Disabled for pure React migration
  useEffect(() => {
    let lastSyncData = '';

    const syncLoop = async () => {
      try {
        const res = await fetch('/api/sync');
        const data = await res.json();

        if (data && !data.empty) {
          const stringified = JSON.stringify(data);
          if (stringified !== lastSyncData) {
            lastSyncData = stringified;
            dispatch({ type: 'SYNC_STATE', payload: data });
          }
        }
      } catch (e) {
        console.error('Sync failed', e);
      }
    };

    const intervalId = setInterval(syncLoop, 1500); // Polling every 1.5s
    return () => clearInterval(intervalId);
  }, []);

  // Broadcast local changes to central sync API - Disabled for pure React migration
  useEffect(() => {
    const broadcast = async () => {
      try {
        // Convert Map to Array for JSON serialization
        const serializedState = {
          ...state,
          pendingMatches: Array.from(state.pendingMatches.entries())
        };

        await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(serializedState)
        });
      } catch (e) {
        // Silent fail for broadcast
      }
    };

    // Broadcast only if we have requests (avoid broadcasting initial empty state over existing server state)
    if (state.requests.length > 0 || state.logs.length > 1) {
      broadcast();
    }
  }, [state.requests.length, state.riders, state.logs.length]);
  */

  return (
    <AppStateContext.Provider value={{ state, dispatch, submitRequest }}>
      {children}
    </AppStateContext.Provider>
  );
}

// Custom hook to use app state
export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return context;
}
