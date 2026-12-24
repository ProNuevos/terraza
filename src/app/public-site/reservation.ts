export interface Reservation {
  name: string;
  phone: string;
  date: string;
  time: string;
  people: string;
  area: string;
  occasion: string;
  note: string;
}

export function reservationMessage(template: string, business: string, reservation: Reservation): string {
  const date = reservation.date
    ? new Date(`${reservation.date}T12:00:00`).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : '';
  const extras = [
    reservation.occasion.trim() && `Ocasión: ${reservation.occasion.trim()}`,
    reservation.note.trim() && `Nota: ${reservation.note.trim()}`,
    reservation.phone.trim() && `Mi teléfono: ${reservation.phone.trim()}`,
  ].filter(Boolean).join('\n');
  const values: Record<string, string> = {
    negocio: business,
    nombre: reservation.name.trim(),
    fecha: date,
    hora: reservation.time,
    personas: reservation.people,
    zona: reservation.area,
    extras,
  };
  return template
    .replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match)
    .replace(/\n{3,}/g, '\n\n');
}

export function whatsappUrl(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
}
