export default function ControlPanel({
                                         address,
                                         setAddress,
                                         departureTime,
                                         setDepartureTime,
                                         onAddDepot,
                                         onAddStop,
                                         onOptimize,
                                         onReset,
                                         loading,
                                         hasDepot,
                                         stopCount,
                                     }) {
    return (
        <div className="absolute top-4 right-4 z-[1000] w-80 bg-zinc-950/95 backdrop-blur rounded-2xl shadow-xl border border-zinc-800 p-5">
            <h2 className="font-semibold text-white mb-1">Plan your route</h2>
            <p className="text-xs text-zinc-400 mb-4">
                Click the map or search an address. First point becomes the depot.
            </p>

            <label className="block mb-3">
                <span className="text-xs font-medium text-zinc-300">Departure time</span>
                <input
                    type="time"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 [color-scheme:dark]"
                />
            </label>

            <label className="block mb-3">
                <span className="text-xs font-medium text-zinc-300">Address</span>
                <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="e.g. MG Road, Bangalore, India"
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-900 text-white placeholder-zinc-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
            </label>

            <div className="grid grid-cols-2 gap-2 mb-4">
                <button
                    onClick={onAddDepot}
                    className="rounded-lg border border-brand-500 text-brand-500 text-sm font-medium py-2 hover:bg-brand-500/10 transition"
                >
                    Set as Depot
                </button>
                <button
                    onClick={onAddStop}
                    className="rounded-lg bg-brand-600 text-white text-sm font-medium py-2 hover:bg-brand-700 transition"
                >
                    Add as Stop
                </button>
            </div>

            <div className="flex gap-2">
                <button
                    onClick={onOptimize}
                    disabled={loading || !hasDepot || stopCount === 0}
                    className="flex-1 rounded-lg bg-white text-black text-sm font-semibold py-2.5 hover:bg-zinc-200 transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    {loading ? 'Optimizing…' : 'Optimize Route'}
                </button>
                <button
                    onClick={onReset}
                    className="rounded-lg border border-zinc-700 text-zinc-300 text-sm font-medium px-4 py-2.5 hover:bg-zinc-900 transition"
                >
                    Reset
                </button>
            </div>
        </div>
    );
}