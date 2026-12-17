export function todayIso(): string { return new Date().toISOString().slice(0, 10); }
export function formatDate(date: string): string { return new Intl.DateTimeFormat("pl-PL", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`)); }

export function formatBookingTime(value: string): string {
  return new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

export function formatBookingRange(startsAt: string, endsAt: string): string {
  return `${formatBookingTime(startsAt)}–${formatBookingTime(endsAt)}`;
}

export function toOfficeDate(value: string | Date, officeTimeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: officeTimeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
}

/** Day and hours in the office time zone, regardless of the browser's one, e.g. "18 gru, 10:00–11:00". */
export function formatOfficeBookingSlot(startsAt: string, endsAt: string, officeTimeZone: string): string {
  const day = new Intl.DateTimeFormat("pl-PL", { timeZone: officeTimeZone, day: "numeric", month: "short" });
  const time = new Intl.DateTimeFormat("pl-PL", { timeZone: officeTimeZone, hour: "2-digit", minute: "2-digit" });
  const start = new Date(startsAt);
  return `${day.format(start)}, ${time.format(start)}–${time.format(new Date(endsAt))}`;
}
