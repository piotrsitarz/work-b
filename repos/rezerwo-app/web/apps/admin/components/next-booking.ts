import type { Booking } from "@rezerwo/api-client";

/** Earliest confirmed booking of the room that has not ended yet; a meeting in progress counts. */
export function findNextBooking(bookings: Booking[], roomId: string, now: number): Booking | undefined {
  return bookings
    .filter((booking) => booking.roomId === roomId && booking.status === "confirmed" && Date.parse(booking.endsAt) > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
}
