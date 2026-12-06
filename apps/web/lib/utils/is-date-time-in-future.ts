/**
 * Indica si date (YYYY-MM-DD) + time (HH:mm) es posterior a ahora,
 * usando hora local del navegador/servidor.
 * Si el formato no es válido, retorna false.
 */
export function isDateTimeInFuture(date: string, time: string): boolean {
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
    const timeMatch = /^(\d{2}):(\d{2})$/.exec(time.trim());

    if (!dateMatch || !timeMatch) return false;

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    const hour = Number(timeMatch[1]);
    const minute = Number(timeMatch[2]);

    const occurredAt = new Date(year, month - 1, day, hour, minute);
    if (Number.isNaN(occurredAt.getTime())) return false;

    return occurredAt.getTime() > Date.now();
}
