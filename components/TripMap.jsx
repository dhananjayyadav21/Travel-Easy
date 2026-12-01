"use client";
import { useEffect, useRef, useState } from "react";
import { MapPin, Navigation } from "lucide-react";

const CAR_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
  <circle cx="18" cy="18" r="18" fill="#7C3AED"/>
  <circle cx="18" cy="18" r="14" fill="#6D28D9"/>
  <path d="M10 20h16v5a1 1 0 01-1 1H11a1 1 0 01-1-1v-5z" fill="white"/>
  <path d="M11 20l3-7h10l3 7" fill="white"/>
  <rect x="12" y="14" width="5" height="4" rx="1" fill="#A5F3FC" opacity="0.9"/>
  <rect x="19" y="14" width="5" height="4" rx="1" fill="#A5F3FC" opacity="0.9"/>
  <circle cx="13" cy="25" r="2.5" fill="#1E1B4B"/>
  <circle cx="23" cy="25" r="2.5" fill="#1E1B4B"/>
  <circle cx="13" cy="25" r="1" fill="white"/>
  <circle cx="23" cy="25" r="1" fill="white"/>
</svg>`;
const CAR_ICON_URL = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(CAR_ICON_SVG)}`;

function MapFallback({ sourceCoords, destinationCoords, height, reason }) {
    const mapsUrl = sourceCoords?.lat && destinationCoords?.lat
        ? `https://www.google.com/maps/dir/?api=1&origin=${sourceCoords.lat},${sourceCoords.lng}&destination=${destinationCoords.lat},${destinationCoords.lng}&travelmode=driving`
        : null;

    return (
        <div
            style={{ height }}
            className="w-full rounded-2xl overflow-hidden relative flex flex-col items-center justify-center gap-4"
        >
            {/* Subtle road-pattern background */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-indigo-50 to-purple-50" />
            <div className="absolute inset-0 opacity-10"
                style={{
                    backgroundImage: `repeating-linear-gradient(90deg, #7c3aed 0, #7c3aed 1px, transparent 1px, transparent 60px),
                                      repeating-linear-gradient(0deg, #7c3aed 0, #7c3aed 1px, transparent 1px, transparent 60px)`
                }}
            />

            {/* Road line */}
            <div className="absolute bottom-1/3 left-0 right-0 h-10 flex items-center justify-center gap-3 opacity-20">
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="h-1.5 w-8 bg-violet-400 rounded-full" />
                ))}
            </div>

            <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
                {/* Animated car icon */}
                <div className="w-14 h-14 rounded-2xl bg-[#7c3aed] shadow-lg shadow-violet-200 flex items-center justify-center">
                    <Navigation size={26} className="text-white" />
                </div>

                {/* Route info */}
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-violet-100 rounded-xl px-4 py-2 shadow-sm">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
                    <span className="text-xs font-semibold text-gray-700 truncate max-w-[100px]">
                        {sourceCoords ? "Source" : "—"}
                    </span>
                    <div className="flex gap-0.5">
                        {[0,1,2].map(i => <div key={i} className="w-1 h-1 rounded-full bg-violet-300" />)}
                    </div>
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
                    <span className="text-xs font-semibold text-gray-700 truncate max-w-[100px]">
                        {destinationCoords ? "Destination" : "—"}
                    </span>
                </div>

                <p className="text-xs text-gray-400 max-w-[200px] leading-relaxed">
                    Live map unavailable. Open in Google Maps for directions.
                </p>

                {mapsUrl && (
                    <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-[#7c3aed] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-violet-200 hover:bg-[#6d28d9] transition"
                    >
                        <MapPin size={13} />
                        Open in Google Maps
                    </a>
                )}
            </div>
        </div>
    );
}

export default function TripMap({ sourceCoords, destinationCoords, liveLocation, height = "300px" }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const liveMarkerRef = useRef(null);
    const directionsRendererRef = useRef(null);
    const coveredPolylineRef = useRef(null);
    const [mapError, setMapError] = useState(false);

    useEffect(() => {
        // Catch Google Maps auth failure — replace the gray error screen with our fallback
        const prev = window.gm_authFailure;
        window.gm_authFailure = () => {
            setMapError(true);
            if (prev) prev();
        };
        return () => { window.gm_authFailure = prev; };
    }, []);

    useEffect(() => {
        if (!mapRef.current || !window.google || mapError) return;
        if (!sourceCoords?.lat || !destinationCoords?.lat) return;

        try {
            const map = new window.google.maps.Map(mapRef.current, {
                zoom: 8,
                center: {
                    lat: (sourceCoords.lat + destinationCoords.lat) / 2,
                    lng: (sourceCoords.lng + destinationCoords.lng) / 2,
                },
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: false,
                zoomControl: true,
                styles: [
                    { featureType: "poi", stylers: [{ visibility: "off" }] },
                    { featureType: "transit", stylers: [{ visibility: "off" }] },
                ],
            });
            mapInstanceRef.current = map;

            new window.google.maps.Marker({
                position: { lat: sourceCoords.lat, lng: sourceCoords.lng },
                map,
                title: "Start",
                icon: { path: window.google.maps.SymbolPath.CIRCLE, scale: 10, fillColor: "#22C55E", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 2 },
            });

            new window.google.maps.Marker({
                position: { lat: destinationCoords.lat, lng: destinationCoords.lng },
                map,
                title: "Destination",
                icon: { path: window.google.maps.SymbolPath.CIRCLE, scale: 10, fillColor: "#EF4444", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 2 },
            });

            const directionsService = new window.google.maps.DirectionsService();
            const directionsRenderer = new window.google.maps.DirectionsRenderer({
                suppressMarkers: true,
                polylineOptions: { strokeColor: "#7C3AED", strokeWeight: 5, strokeOpacity: 0.5 },
            });
            directionsRenderer.setMap(map);
            directionsRendererRef.current = directionsRenderer;

            directionsService.route(
                {
                    origin: { lat: sourceCoords.lat, lng: sourceCoords.lng },
                    destination: { lat: destinationCoords.lat, lng: destinationCoords.lng },
                    travelMode: window.google.maps.TravelMode.DRIVING,
                },
                (result, status) => {
                    if (status === "OK") directionsRenderer.setDirections(result);
                }
            );
        } catch {
            setMapError(true);
        }
    }, [sourceCoords, destinationCoords, mapError]);

    useEffect(() => {
        if (!mapInstanceRef.current || !window.google || !liveLocation?.lat || mapError) return;
        try {
            const pos = { lat: liveLocation.lat, lng: liveLocation.lng };
            if (liveMarkerRef.current) {
                liveMarkerRef.current.setPosition(pos);
            } else {
                liveMarkerRef.current = new window.google.maps.Marker({
                    position: pos, map: mapInstanceRef.current, title: "Your Location",
                    icon: { url: CAR_ICON_URL, scaledSize: new window.google.maps.Size(40, 40), anchor: new window.google.maps.Point(20, 20) },
                    zIndex: 999,
                });
            }
            if (sourceCoords?.lat) {
                if (coveredPolylineRef.current) coveredPolylineRef.current.setMap(null);
                coveredPolylineRef.current = new window.google.maps.Polyline({
                    path: [{ lat: sourceCoords.lat, lng: sourceCoords.lng }, pos],
                    strokeColor: "#7C3AED", strokeWeight: 6, strokeOpacity: 1, map: mapInstanceRef.current,
                });
            }
            mapInstanceRef.current.panTo(pos);
            if (mapInstanceRef.current.getZoom() < 12) mapInstanceRef.current.setZoom(13);
        } catch {
            setMapError(true);
        }
    }, [liveLocation, sourceCoords, mapError]);

    if (!sourceCoords?.lat || !destinationCoords?.lat) {
        return (
            <div style={{ height }} className="w-full bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 text-sm border border-gray-100">
                No route coordinates available.
            </div>
        );
    }

    if (mapError || !process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
        return <MapFallback sourceCoords={sourceCoords} destinationCoords={destinationCoords} height={height} />;
    }

    return <div ref={mapRef} style={{ height }} className="w-full rounded-2xl overflow-hidden" />;
}
