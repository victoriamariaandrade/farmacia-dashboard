export function fmtMoney(v) {
    return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function fmtDate(d) {
    if (!d) return '';
    const dt = new Date(d);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

export function daysUntil(date) {
    if (!date) return Infinity;
    const d = new Date(date);
    return Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
}
