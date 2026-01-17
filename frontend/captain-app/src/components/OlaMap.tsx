import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

interface OlaMapProps {
    center: { lat: number; lng: number };
}

const OlaMap: React.FC<OlaMapProps> = ({ center }) => {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<maplibregl.Map | null>(null);
    const [apiKey] = useState(import.meta.env.VITE_OLA_MAPS_API_KEY || ''); // Ensure invalid key doesn't crash

    useEffect(() => {
        if (map.current) return;
        if (!mapContainer.current) return;

        // OLA MAPS STYLE URL (You need to replace this if it differs)
        // Usually: https://api.olakrutrim.com/v1/styles/default-light-standard?api_key=...
        // For now, I will use a placeholder or generic OSM if key is missing to prevent crash.
        const styleUrl = apiKey
            ? `https://api.olakrutrim.com/v1/styles/default-light-standard/style.json?api_key=${apiKey}`
            : 'https://demotiles.maplibre.org/style.json'; // Fallback

        map.current = new maplibregl.Map({
            container: mapContainer.current,
            style: styleUrl,
            center: [center.lng, center.lat],
            zoom: 14,
            attributionControl: false
        });

        map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

        // Add Marker
        new maplibregl.Marker({ color: '#FF0000' })
            .setLngLat([center.lng, center.lat])
            .addTo(map.current);

    }, [apiKey, center]);

    return (
        <div ref={mapContainer} className="w-full h-full" />
    );
};

export default OlaMap;
