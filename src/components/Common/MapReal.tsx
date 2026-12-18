import React, { useEffect, useState, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import { Rider } from '@/lib/sampleData';
import { UserRequest } from '@/lib/matchingEngine';

import L from 'leaflet';

/**
 * MapReal: Vanilla Leaflet Implementation
 * This bypasses react-leaflet entirely to resolve "render is not a function" errors.
 */
export default function MapReal({ riders, requests = [], pendingMatches, height = "250px", className = "" }: any) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<any>(null);
    const markersRef = useRef<Map<string, any>>(new Map()); // Stable markers
    const layersRef = useRef<any[]>([]); // Polylines and nodes
    const [isClient, setIsClient] = useState(false);
    const lastBoundsHash = useRef<string>("");

    useEffect(() => {
        setIsClient(true);
    }, []);

    // Initialize map
    useEffect(() => {
        if (!isClient || !L || !mapRef.current || mapInstance.current) return;

        // Fix default icons
        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        mapInstance.current = L.map(mapRef.current, {
            zoomControl: false,
            scrollWheelZoom: false,
            attributionControl: false,
            fadeAnimation: true,
            zoomAnimation: true
        }).setView([19.0760, 72.8777], 12);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap'
        }).addTo(mapInstance.current);

        // Handle Resize
        const resizeObserver = new ResizeObserver(() => {
            if (mapInstance.current) {
                mapInstance.current.invalidateSize();
            }
        });
        resizeObserver.observe(mapRef.current);

        return () => {
            resizeObserver.disconnect();
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, [isClient]);

    // Update markers and paths
    useEffect(() => {
        if (!mapInstance.current || !L) return;

        // 1. Manage Layers (Polylines and Nodes - clear every update as they change sequence)
        layersRef.current.forEach(layer => layer.remove());
        layersRef.current = [];

        const allCoords: [number, number][] = [];
        const currentRiderIds = new Set(riders.map((r: any) => r.id));
        const currentRequestIds = new Set(requests.map((r: any) => r.id));

        // Cleanup markers that are no longer present
        markersRef.current.forEach((marker, id) => {
            if (!currentRiderIds.has(id) && !currentRequestIds.has(id)) {
                marker.remove();
                markersRef.current.delete(id);
            }
        });

        // 1. Draw Searching Requests
        const searchingRequests = requests.filter((r: any) => r.status === 'searching');
        searchingRequests.forEach((req: any) => {
            allCoords.push(req.pickupCoords);
            let marker = markersRef.current.get(req.id);
            const reqIcon = L.divIcon({
                html: `
                    <div class="relative">
                        <div class="absolute inset-0 bg-yellow-400 rounded-full animate-ping opacity-40"></div>
                        <div class="relative bg-slate-900 border border-yellow-500/50 rounded-full w-8 h-8 flex items-center justify-center shadow-[0_0_15px_rgba(234,179,8,0.3)]">
                            <span class="text-base">${req.type === 'order' ? '🍔' : '🚕'}</span>
                        </div>
                    </div>
                `,
                className: '',
                iconSize: [32, 32],
                iconAnchor: [16, 16]
            });

            if (marker) {
                marker.setLatLng(req.pickupCoords);
            } else {
                marker = L.marker(req.pickupCoords, { icon: reqIcon })
                    .bindPopup(`<div class="text-xs font-bold text-slate-900">${req.type === 'order' ? 'Food Order' : 'Ride Request'}</div>`)
                    .addTo(mapInstance.current);
                markersRef.current.set(req.id, marker);
            }
        });

        // 2. Draw Riders and their Paths
        riders.forEach((rider: Rider) => {
            allCoords.push([rider.currentCoords[0], rider.currentCoords[1]]);

            let match = null;
            if (pendingMatches) {
                match = typeof pendingMatches.get === 'function'
                    ? pendingMatches.get(rider.id)
                    : pendingMatches[rider.id];
            }

            const isActive = !!match;

            // Draw Path if exists (These are temp layers, re-drawn every state update)
            if (match && match.bestSequence) {
                const pathCoords = match.bestSequence.map((c: any) => [c[0], c[1]]);
                const polyline = L.polyline(pathCoords, {
                    color: '#10b981',
                    weight: 3,
                    opacity: 0.8,
                    dashArray: '5, 10'
                }).addTo(mapInstance.current);
                layersRef.current.push(polyline);

                // Draw Nodes
                match.bestSequence.map((pos: [number, number], idx: number) => {
                    if (idx === 0) return;
                    const emojiList = ["👤", "📦", "🏠", "📍", "🏁"];
                    const label = emojiList[idx] || "📍";
                    const nodeIcon = L.divIcon({
                        html: `<div class="flex items-center justify-center bg-[#020617] border border-emerald-500/50 rounded-full w-4 h-4 shadow-[0_0_10px_rgba(16,185,129,0.3)] text-[8px] font-bold">${label}</div>`,
                        className: '',
                        iconSize: [16, 16],
                        iconAnchor: [8, 8]
                    });
                    const nodeMarker = L.marker(pos, { icon: nodeIcon })
                        .addTo(mapInstance.current);
                    layersRef.current.push(nodeMarker);
                });
            }

            // Update or Create Rider Marker
            let marker = markersRef.current.get(rider.id);
            const riderIcon = L.divIcon({
                html: `
                    <div class="relative">
                        ${isActive ? '<div class="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-40"></div>' : ''}
                        <div class="relative bg-slate-900 border border-emerald-500/40 rounded-full w-9 h-9 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)] transform transition-transform duration-300 backdrop-blur-md">
                            <span class="text-xl">${rider.type === 'rapido' ? '🏍️' : '🚴'}</span>
                        </div>
                        <div class="absolute -top-7 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 text-[7px] font-black px-1.5 py-0.5 rounded shadow-[0_0_10px_rgba(16,185,129,0.5)] whitespace-nowrap uppercase tracking-tighter">
                            ${rider.name.split(' ')[0]}
                        </div>
                    </div>
                `,
                className: '',
                iconSize: [36, 36],
                iconAnchor: [18, 18],
            });

            if (marker) {
                marker.setLatLng(rider.currentCoords);
                // Update icon if status changed (Active/Inactive)
                marker.setIcon(riderIcon);
            } else {
                marker = L.marker(rider.currentCoords, { icon: riderIcon })
                    .bindPopup(`<div class="p-1 font-black text-[10px] uppercase text-slate-800">${rider.name}</div>`)
                    .addTo(mapInstance.current);
                markersRef.current.set(rider.id, marker);
            }
        });

        // 3. Smart Fit Bounds: Follow movements and new requests
        const ridersSignature = riders.map((r: any) => `${r.id}:${r.status}`).join(',');
        const requestsSignature = requests.length;
        const boundsHash = `${requestsSignature}-${ridersSignature}`;

        if (allCoords.length > 0 && boundsHash !== lastBoundsHash.current) {
            try {
                const bounds = L.latLngBounds(allCoords);
                mapInstance.current.fitBounds(bounds, {
                    padding: [40, 40],
                    maxZoom: 14,
                    animate: true,
                    duration: 0.5
                });
                lastBoundsHash.current = boundsHash;
            } catch (e) { }
        }

        // Force tile refresh if things look like "puzzles"
        setTimeout(() => {
            if (mapInstance.current) mapInstance.current.invalidateSize();
        }, 100);

    }, [riders, requests, pendingMatches, isClient]);

    return (
        <div className={`relative rounded-2xl overflow-hidden border border-white/10 shadow-3xl bg-slate-950 isolate ${className}`} style={{ height }}>
            {/* The actual map DOM container */}
            <div ref={mapRef} style={{ height: '100%', width: '100%' }} className="z-0" />

            {!isClient && (
                <div className="absolute inset-0 bg-slate-950 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-10 h-10 border-[3px] border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Initializing Neural Mesh</span>
                    </div>
                </div>
            )}

            {/* Live Indicator Overlay */}
            <div className="absolute top-4 left-4 z-[1000] bg-slate-900/90 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl shadow-2xl flex items-center gap-2.5 pointer-events-none">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></span>
                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.2em]">Live Uplink</span>
            </div>
        </div>
    );
}
