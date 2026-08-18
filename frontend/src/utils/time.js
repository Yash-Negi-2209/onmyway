export function secondsOfDayFromTimeInput(value) {
    if (!value) return 8 * 3600;
    const [h, m] = value.split(':').map(Number);
    return h * 3600 + m * 60;
}

export function formatClockTime(secondsOfDay) {
    const wrapped = ((secondsOfDay % 86400) + 86400) % 86400;
    let h = Math.floor(wrapped / 3600);
    const m = Math.floor((wrapped % 3600) / 60);
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function formatDuration(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.round((totalSeconds % 3600) / 60);
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
}