export async function geocodeAddress(address) {
    const res = await fetch('/api/geocode', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: address,
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Geocoding failed (${res.status})`);
    }
    return res.json();
}

export async function optimizeRoute(payload) {
    const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Optimization failed (${res.status})`);
    }
    return res.json();
}