import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline, ZoomControl } from 'react-leaflet';
import L from 'leaflet';

// Fix for default marker icons in Leaflet with Vite/React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

interface MapControlProps {
    center: [number, number];
    zoom?: number;
    markers?: Array<{
        position: [number, number];
        title: string;
        description?: string;
        type?: 'Medical' | 'Transport' | 'Facility' | 'User';
    }>;
    shuttles?: Array<{
        id: string;
        position: [number, number];
        name: string;
        occupancy: 'Low' | 'Medium' | 'High';
        status: string;
    }>;
    route?: [number, number][];
    className?: string;
}

const getOccupancyColor = (occ: string) => {
    switch (occ) {
        case 'Low': return '#22c55e'; // Green
        case 'Medium': return '#eab308'; // Yellow
        case 'High': return '#ef4444'; // Red
        default: return '#64748b';
    }
};

// Component to handle map view updates and bounds fitting
const MapController: React.FC<{ center: [number, number], zoom: number, route: [number, number][] }> = ({ center, zoom, route }) => {
    const map = useMap();

    useEffect(() => {
        if (route && route.length > 0) {
            const bounds = L.polyline(route).getBounds();
            map.fitBounds(bounds, { padding: [50, 50], animate: true });
        } else {
            map.setView(center, zoom, { animate: true });
        }
    }, [center, zoom, route, map]);

    return null;
};

const MapControl: React.FC<MapControlProps> = ({
    center,
    zoom = 14,
    markers = [],
    shuttles = [],
    route = [],
    className = "h-[450px] w-full rounded-[2.5rem] overflow-hidden border border-slate-100 dark:border-slate-800 shadow-inner"
}) => {
    return (
        <div className={className}>
            <MapContainer
                center={center}
                zoom={zoom}
                scrollWheelZoom={true}
                zoomControl={false}
                style={{ height: '100%', width: '100%', background: '#f8fafc' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" // Cleaner, more premium theme
                />

                <ZoomControl position="bottomright" />
                <MapController center={center} zoom={zoom} route={route} />

                {markers.map((marker, idx) => (
                    <Marker
                        key={idx}
                        position={marker.position}
                    >
                        <Popup className="custom-popup">
                            <div className="p-2 min-w-[150px]">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className={`w-2 h-2 rounded-full ${marker.type === 'Medical' ? 'bg-red-500' : marker.type === 'Transport' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{marker.type || 'Location'}</span>
                                </div>
                                <h4 className="font-bold text-slate-800 dark:text-slate-900 text-sm leading-tight">{marker.title}</h4>
                                {marker.description && <p className="text-xs text-slate-500 mt-1 font-medium">{marker.description}</p>}
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {shuttles?.map((shuttle) => (
                    <Marker
                        key={shuttle.id}
                        position={shuttle.position}
                        icon={L.divIcon({
                            className: 'custom-shuttle-marker',
                            html: `
                                <div style="position: relative;">
                                    <div style="background: white; padding: 4px; border-radius: 50%; box-shadow: 0 4px 12px rgba(0,0,0,0.2); border: 2px solid ${getOccupancyColor(shuttle.occupancy)}; transition: all 0.3s;">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${getOccupancyColor(shuttle.occupancy)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7c0 1.1.9 2 2 2h10"></path>
                                            <circle cx="7" cy="17" r="2"></circle>
                                            <circle cx="15" cy="17" r="2"></circle>
                                        </svg>
                                    </div>
                                    <div style="position: absolute; top: -4px; right: -4px; width: 10px; height: 10px; background: ${getOccupancyColor(shuttle.occupancy)}; border-radius: 50%; border: 2px solid white; animation: pulse 2s infinite;"></div>
                                </div>
                            `,
                            iconSize: [24, 24],
                            iconAnchor: [12, 12]
                        })}
                    >
                        <Popup>
                            <div className="p-2">
                                <p className="font-black text-slate-800">{shuttle.name}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{shuttle.status}</p>
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="px-2 py-0.5 rounded-full text-[10px] font-black text-white" style={{ background: getOccupancyColor(shuttle.occupancy) }}>
                                        {shuttle.occupancy} Load
                                    </div>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {route.length > 0 && (
                    <>
                        {/* The "Glow" effect */}
                        <Polyline
                            positions={route}
                            color="#22c55e"
                            weight={14}
                            opacity={0.3}
                            lineCap="round"
                            lineJoin="round"
                        />
                        {/* The Main Route Line */}
                        <Polyline
                            positions={route}
                            color="#1a5f2b"
                            weight={6}
                            opacity={1}
                            lineCap="round"
                            lineJoin="round"
                            dashArray="1, 12" /* Creates a flow-like animation effect with CSS */
                        />
                    </>
                )}
            </MapContainer>
        </div>
    );
};

export default MapControl;
