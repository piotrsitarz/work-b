import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getBookings, getRooms, type Booking, type Room } from "@rezerwo/api-client";
import AdminPage from "../components/AdminPage";

vi.mock("@rezerwo/api-client", () => ({ getRooms: vi.fn(), getBookings: vi.fn() }));

const now = "2026-12-17T09:30:00Z";
const wisla: Room = { id: "1", name: "Wisła", office: "Warszawa", capacity: 12, equipment: ["tablica"], hourlyRateMinor: 12000, weeklyBookingCount: 0 };
const odra: Room = { ...wisla, id: "2", name: "Odra" };
const tejo: Room = { ...wisla, id: "7", name: "Tejo", office: "Lizbona" };

function booking(startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id: startsAt, roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt, endsAt, title: "Spotkanie", attendees: 2, status: "confirmed", ...overrides };
}

async function openPanel(bookings: Booking[]) {
  vi.mocked(getRooms).mockResolvedValue([wisla, odra, tejo]);
  vi.mocked(getBookings).mockResolvedValue(bookings);
  render(<AdminPage />);
  await screen.findByRole("row", { name: /^Wisła/ });
}

function roomsTable() { return screen.getAllByRole("table")[0]; }
function cells(room: string) {
  return within(within(roomsTable()).getByRole("row", { name: new RegExp(`^${room}`) })).getAllByRole("cell").map((cell) => cell.textContent);
}
function nextBooking(room: string) { return cells(room)[4]; }

describe("next booking column", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date(now) }); });
  afterEach(() => { vi.useRealTimers(); });

  it("is the last column and leaves the other ones unchanged", async () => {
    await openPanel([booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z")]);
    expect(within(roomsTable()).getAllByRole("columnheader").map((header) => header.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
    expect(cells("Wisła")).toEqual(["Wisła", "12 os.", "120 zł/h", "tablica", "18 gru, 10:00–11:00"]);
  });

  it("shows the earliest upcoming booking of the given room only", async () => {
    await openPanel([
      booking("2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
      booking("2026-12-18T13:00:00Z", "2026-12-18T14:00:00Z"),
    ]);
    expect(nextBooking("Wisła")).toBe("18 gru, 10:00–11:00");
    expect(nextBooking("Odra")).toBe("brak");
  });

  it("keeps a meeting in progress as the next one", async () => {
    await openPanel([booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"), booking("2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z")]);
    expect(nextBooking("Wisła")).toBe("17 gru, 10:00–11:00");
  });

  it("skips meetings that have ended, also right now", async () => {
    await openPanel([
      booking("2026-12-16T09:00:00Z", "2026-12-16T10:00:00Z"),
      booking("2026-12-17T08:30:00Z", now),
      booking("2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("2026-12-17T08:00:00Z", "2026-12-17T09:00:00Z", { roomId: "2" }),
    ]);
    expect(nextBooking("Wisła")).toBe("19 gru, 12:00–13:00");
    expect(nextBooking("Odra")).toBe("brak");
  });

  it("ignores cancelled bookings", async () => {
    await openPanel([
      booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" }),
      booking("2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("2026-12-18T11:00:00Z", "2026-12-18T12:00:00Z", { roomId: "2", status: "cancelled" }),
    ]);
    expect(nextBooking("Wisła")).toBe("19 gru, 12:00–13:00");
    expect(nextBooking("Odra")).toBe("brak");
  });

  it("uses the time of the room's office", async () => {
    await openPanel([
      booking("2026-12-18T10:00:00+00:00", "2026-12-18T11:00:00+00:00"),
      booking("2026-12-18T10:00:00+00:00", "2026-12-18T11:00:00+00:00", { id: "tejo", roomId: "7", office: "Lizbona" }),
    ]);
    expect(nextBooking("Wisła")).toBe("18 gru, 11:00–12:00");
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(nextBooking("Tejo")).toBe("18 gru, 10:00–11:00");
  });

  it("keeps the value from the moment the panel was opened", async () => {
    await openPanel([booking("2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z"), booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z")]);
    vi.setSystemTime(new Date("2026-12-17T12:00:00Z"));
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    fireEvent.click(screen.getByRole("button", { name: "Warszawa" }));
    expect(nextBooking("Wisła")).toBe("17 gru, 10:00–11:00");
  });
});
