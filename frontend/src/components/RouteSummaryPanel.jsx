import { formatClockTime, formatDuration } from '../utils/time.js';

export default function RouteSummaryPanel({ result, departureSeconds, stopsById }) {
    if (!result) return null;

    const km = (result.totalDistanceMeters / 1000).toFixed(1);

    return (
        <div className="absolute bottom-4 left-4 z-[1000] w-96 max-h-[70vh] overflow-y-auto bg-zinc-950/95 backdrop-blur rounded-2xl shadow-xl border border-zinc-800 p-5">
            <div className="flex items-baseline justify-between mb-1">
                <h3 className="font-semibold text-white">Optimized Route</h3>
                <span className="text-xs text-zinc-500">Departs {formatClockTime(departureSeconds)}</span>
            </div>
            <div className="flex gap-4 text-sm text-zinc-400 mb-4">
        <span>
          <b className="text-white">{km}</b> km
        </span>
                <span>
          <b className="text-white">{formatDuration(result.totalDurationSeconds)}</b> total
        </span>
            </div>

            <ol className="relative border-l border-zinc-800 pl-4 space-y-4">
                {result.orderedStops.map((s, i) => {
                    const marker = stopsById(s.label);
                    const arrival = result.estimatedArrivalSeconds
                        ? formatClockTime(departureSeconds + result.estimatedArrivalSeconds[i])
                        : null;
                    const hasWindow = marker && marker.windowStartHour != null && marker.windowEndHour != null;

                    return (
                        <li key={i} className="relative">
              <span
                  className={`absolute -left-[22px] top-0 w-4 h-4 rounded-full border-2 border-black ${
                      s.label === 'Depot' ? 'bg-rose-500' : 'bg-brand-600'
                  }`}
              />
                            <div className="text-sm font-medium text-white">
                                {i + 1}. {s.label}
                            </div>
                            {hasWindow && (
                                <div className="text-xs text-brand-500">
                                    Window {marker.windowStartHour}:00–{marker.windowEndHour}:00
                                </div>
                            )}
                            {arrival && <div className="text-xs text-zinc-500">Arrive ~{arrival}</div>}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}