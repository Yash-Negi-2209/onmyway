import L from 'leaflet';

function pinSvg(colorClass, content) {
    return `
    <div class="relative w-full h-full ${colorClass}">
      <svg viewBox="0 0 34 44" class="w-full h-full drop-shadow-md">
        <path d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 27 17 27s17-14.3 17-27C34 7.6 26.4 0 17 0z" fill="currentColor"/>
      </svg>
      <div class="absolute inset-x-0 top-[8px] flex justify-center pointer-events-none">
        <span class="text-white text-[11px] font-bold leading-none">${content}</span>
      </div>
    </div>
  `;
}

export function depotIcon() {
    return L.divIcon({
        html: pinSvg('text-rose-600', 'S/D'),
        className: '',
        iconSize: [34, 44],
        iconAnchor: [17, 44],
        popupAnchor: [0, -40],
    });
}

export function stopIcon(index) {
    return L.divIcon({
        html: pinSvg('text-slate-500', index + 1),
        className: '',
        iconSize: [34, 44],
        iconAnchor: [17, 44],
        popupAnchor: [0, -40],
    });
}

export function orderedIcon(number, isDepot) {
    return L.divIcon({
        html: pinSvg(isDepot ? 'text-rose-600' : 'text-brand-600', number),
        className: '',
        iconSize: [34, 44],
        iconAnchor: [17, 44],
        popupAnchor: [0, -40],
    });
}