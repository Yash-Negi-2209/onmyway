export default function StopPopupForm({ stop, onChange }) {
    const hasWindow = stop.windowStartHour !== null && stop.windowEndHour !== null;

    return (
        <div className="w-56 text-sm">
            <div className="font-semibold text-white mb-2">{stop.label}</div>

            <div className="grid grid-cols-2 gap-2 mb-2">
                <label className="block">
                    <span className="text-xs text-zinc-400">Window start</span>
                    <input
                        type="number"
                        min="0"
                        max="23"
                        value={stop.windowStartHour ?? ''}
                        onChange={(e) =>
                            onChange(stop.id, 'windowStartHour', e.target.value === '' ? null : Number(e.target.value))
                        }
                        className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-900 text-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                </label>
                <label className="block">
                    <span className="text-xs text-zinc-400">Window end</span>
                    <input
                        type="number"
                        min="0"
                        max="23"
                        value={stop.windowEndHour ?? ''}
                        onChange={(e) =>
                            onChange(stop.id, 'windowEndHour', e.target.value === '' ? null : Number(e.target.value))
                        }
                        className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-900 text-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                </label>
            </div>

            <label className="block mb-2">
                <span className="text-xs text-zinc-400">Service time (min)</span>
                <input
                    type="number"
                    min="0"
                    value={stop.serviceMinutes}
                    onChange={(e) => onChange(stop.id, 'serviceMinutes', Number(e.target.value))}
                    className="mt-1 w-full rounded-md border border-zinc-700 bg-zinc-900 text-white px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
            </label>

            {hasWindow ? (
                <div className="flex items-center justify-between bg-brand-500/10 text-brand-400 text-xs rounded-md px-2 py-1">
          <span>
            Window {stop.windowStartHour}:00–{stop.windowEndHour}:00
          </span>
                    <button
                        onClick={() => {
                            onChange(stop.id, 'windowStartHour', null);
                            onChange(stop.id, 'windowEndHour', null);
                        }}
                        className="underline hover:text-brand-300"
                    >
                        clear
                    </button>
                </div>
            ) : (
                <div className="text-xs text-zinc-500">No delivery window set</div>
            )}
        </div>
    );
}