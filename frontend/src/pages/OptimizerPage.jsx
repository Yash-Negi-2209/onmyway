import { useState, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import MapClickHandler from '../components/MapClickHandler.jsx';
import StopPopupForm from '../components/StopPopupForm.jsx';
import ControlPanel from '../components/ControlPanel.jsx';
import RouteSummaryPanel from '../components/RouteSummaryPanel.jsx';
import { depotIcon, stopIcon, orderedIcon } from '../utils/icons.js';
import { secondsOfDayFromTimeInput } from '../utils/time.js';
import { geocodeAddress, optimizeRoute } from '../api/routeApi.js';

let nextId = 1;

function FitBoundsToRoute({ geometry }) {
    const map = useMap();
    useEffect(() => {
        if (!geometry) return;
        const layer = L.geoJSON(JSON.parse(geometry));
        const bounds = layer.getBounds();
        if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40] });
    }, [geometry, map]);
    return null;
}

export default function OptimizerPage() {
    const [depot, setDepot] = useState(null);
    const [stops, setStops] = useState([]);
    const [address, setAddress] = useState('');
    const [departureTime, setDepartureTime] = useState('08:00');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleMapClick = useCallback(
        (latlng) => {
            if (!depot) {
                setDepot({ id: nextId++, label: 'Depot', lat: latlng.lat, lng: latlng.lng });
            } else {
                setStops((prev) => [
                    ...prev,
                    {
                        id: nextId++,
                        label: `Stop ${prev.length + 1}`,
                        lat: latlng.lat,
                        lng: latlng.lng,
                        windowStartHour: null,
                        windowEndHour: null,
                        serviceMinutes: 5,
                    },
                ]);
            }
            setResult(null);
        },
        [depot]
    );

    async function handleAddByAddress(asDepot) {
        if (!address.trim()) return;
        try {
            setError(null);
            const geo = await geocodeAddress(address.trim());
            if (asDepot) {
                setDepot({ id: nextId++, label: 'Depot', lat: geo.lat, lng: geo.lng });
            } else {
                setStops((prev) => [
                    ...prev,
                    {
                        id: nextId++,
                        label: `Stop ${prev.length + 1}`,
                        lat: geo.lat,
                        lng: geo.lng,
                        windowStartHour: null,
                        windowEndHour: null,
                        serviceMinutes: 5,
                    },
                ]);
            }
            setAddress('');
            setResult(null);
        } catch (e) {
            setError(e.message);
        }
    }

    function updateStopField(id, field, value) {
        setStops((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
        setResult(null);
    }

    function handleDepotDrag(latlng) {
        setDepot((d) => ({ ...d, lat: latlng.lat, lng: latlng.lng }));
        setResult(null);
    }

    function handleStopDrag(id, latlng) {
        setStops((prev) => prev.map((s) => (s.id === id ? { ...s, lat: latlng.lat, lng: latlng.lng } : s)));
        setResult(null);
    }

    async function handleOptimize() {
        if (!depot || stops.length === 0) return;
        setLoading(true);
        setError(null);
        try {
            const departureSec = secondsOfDayFromTimeInput(departureTime);
            const toApiStop = (s, isDepot) => {
                const base = {
                    label: s.label,
                    lat: s.lat,
                    lng: s.lng,
                    serviceTimeSeconds: isDepot ? 0 : s.serviceMinutes * 60,
                };
                if (!isDepot && s.windowStartHour != null && s.windowEndHour != null) {
                    const start = Math.max(0, s.windowStartHour * 3600 - departureSec);
                    const end = Math.max(start, s.windowEndHour * 3600 - departureSec);
                    base.windowStartSeconds = start;
                    base.windowEndSeconds = end;
                }
                return base;
            };

            const payload = {
                depot: toApiStop(depot, true),
                stops: stops.map((s) => toApiStop(s, false)),
            };

            const data = await optimizeRoute(payload);
            setResult(data);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    function handleReset() {
        setDepot(null);
        setStops([]);
        setResult(null);
        setError(null);
    }

    function findStopByLabel(label) {
        if (label === 'Depot') return depot;
        return stops.find((s) => s.label === label);
    }

    const orderIndexByLabel = {};
    if (result) {
        result.orderedStops.forEach((s, i) => {
            orderIndexByLabel[s.label] = i + 1;
        });
    }

    return (
        <div className="relative w-screen h-screen">
            <Link
                to="/"
                className="absolute top-4 left-4 z-[1000] bg-zinc-950/95 backdrop-blur rounded-full shadow-md px-4 py-2 text-sm font-medium text-white hover:bg-zinc-900"
            >
                ← OnMyWay
            </Link>

            <MapContainer center={[12.9716, 77.5946]} zoom={12} className="w-full h-full">
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution="&copy; OpenStreetMap contributors"
                />
                <MapClickHandler onMapClick={handleMapClick} />

                {depot && (
                    <Marker
                        position={[depot.lat, depot.lng]}
                        draggable
                        icon={result ? orderedIcon(orderIndexByLabel['Depot'] ?? 'D', true) : depotIcon()}
                        eventHandlers={{ dragend: (e) => handleDepotDrag(e.target.getLatLng()) }}
                    >
                        <Popup>Depot</Popup>
                    </Marker>
                )}

                {stops.map((s, i) => (
                    <Marker
                        key={s.id}
                        position={[s.lat, s.lng]}
                        draggable
                        icon={result ? orderedIcon(orderIndexByLabel[s.label] ?? i + 1, false) : stopIcon(i)}
                        eventHandlers={{ dragend: (e) => handleStopDrag(s.id, e.target.getLatLng()) }}
                    >
                        <Popup>
                            <StopPopupForm stop={s} onChange={updateStopField} />
                        </Popup>
                    </Marker>
                ))}

                {result && (
                    <>
                        <GeoJSON
                            key={result.geometry}
                            data={JSON.parse(result.geometry)}
                            style={{ color: '#2f5bd1', weight: 5, opacity: 0.85 }}
                        />
                        <FitBoundsToRoute geometry={result.geometry} />
                    </>
                )}
            </MapContainer>

            <ControlPanel
                address={address}
                setAddress={setAddress}
                departureTime={departureTime}
                setDepartureTime={setDepartureTime}
                onAddDepot={() => handleAddByAddress(true)}
                onAddStop={() => handleAddByAddress(false)}
                onOptimize={handleOptimize}
                onReset={handleReset}
                loading={loading}
                hasDepot={!!depot}
                stopCount={stops.length}
            />

            <RouteSummaryPanel
                result={result}
                departureSeconds={secondsOfDayFromTimeInput(departureTime)}
                stopsById={findStopByLabel}
            />

            {error && (
                <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[1000] bg-rose-50 border border-rose-200 text-rose-700 text-sm px-4 py-2 rounded-lg shadow-md">
                    {error}
                </div>
            )}
        </div>
    );
}