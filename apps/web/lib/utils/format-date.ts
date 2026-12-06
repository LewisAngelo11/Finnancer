export function formatDateTime(value: string): string {
    // Extrae "2026-12-04" y "12:36" y crea la fecha en local
    const [datePart] = value.split("T");
    const [year, month, day] = datePart.split("-").map(Number);
    const timePart = value.split("T")[1] ?? "00:00";
    const [hour, minute] = timePart.slice(0, 5).split(":").map(Number);

    return new Intl.DateTimeFormat("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(new Date(year, month - 1, day, hour, minute));
}