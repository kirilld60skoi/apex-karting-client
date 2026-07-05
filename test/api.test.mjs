import test from "node:test";
import assert from "node:assert/strict";
import { createMemoryApi } from "../src/api.js";
import { createSeedData } from "../src/data.js";

const baseDate = new Date("2026-07-05T09:00:00.000Z");

test("getSlots returns available slots for the default 7 day window", () => {
  const api = createMemoryApi(createSeedData(baseDate));
  const slots = api.getSlots({ now: baseDate });

  assert.ok(slots.length > 0);
  assert.ok(slots.every((slot) => slot.status === "available"));
  assert.ok(slots.every((slot) => slot.availableSeats > 0));
  assert.equal(slots.some((slot) => slot.id === "slot-weather-cancelled"), false);
});

test("createBooking rejects slot when no rental equipment is left", () => {
  const api = createMemoryApi(createSeedData(baseDate));
  const result = api.createBooking({
    slotId: "slot-short-2",
    customerName: "Иван",
    phone: "+7 900 000-00-00",
    equipmentNeeded: true
  });

  assert.equal(result.ok, false);
  assert.equal(result.status, 409);
});

test("createBooking accounts for already reserved rental equipment", () => {
  const api = createMemoryApi(createSeedData(baseDate));

  for (let index = 0; index < 7; index += 1) {
    const result = api.createBooking({
      slotId: "slot-long-1",
      customerName: `Клиент ${index}`,
      phone: `+7 900 000-00-0${index}`,
      equipmentNeeded: true
    });
    assert.equal(result.ok, true);
  }

  const slotBeforeConflict = api.getSlots({ now: baseDate }).find((slot) => slot.id === "slot-long-1");
  const conflict = api.createBooking({
    slotId: "slot-long-1",
    customerName: "Мария",
    phone: "+7 900 000-00-99",
    equipmentNeeded: true
  });

  assert.equal(slotBeforeConflict.availableSeats, 5);
  assert.equal(slotBeforeConflict.availableRentalSets, 0);
  assert.equal(conflict.ok, false);
  assert.equal(conflict.status, 409);
});

test("createBooking validates required customer contacts", () => {
  const api = createMemoryApi(createSeedData(baseDate));
  const result = api.createBooking({
    slotId: "slot-short-1",
    customerName: " ",
    phone: "",
    equipmentNeeded: false
  });

  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});

test("createBooking decreases available seats through confirmed booking occupancy", () => {
  const api = createMemoryApi(createSeedData(baseDate));
  const before = api.getSlots({ now: baseDate }).find((slot) => slot.id === "slot-short-1");

  const result = api.createBooking({
    slotId: "slot-short-1",
    customerName: "Иван",
    phone: "+7 900 000-00-00",
    equipmentNeeded: false
  });

  const after = api.getSlots({ now: baseDate }).find((slot) => slot.id === "slot-short-1");
  assert.equal(result.ok, true);
  assert.equal(after.availableSeats, before.availableSeats - 1);
});

test("cancelBooking blocks late cancellation inside 30 minutes before start", () => {
  const api = createMemoryApi(createSeedData(baseDate));
  const booking = api.createBooking({
    slotId: "slot-short-1",
    customerName: "Иван",
    phone: "+7 900 000-00-00",
    equipmentNeeded: false
  }).booking;

  const result = api.cancelBooking(booking.id, "2026-07-05T17:40:00.000Z");
  assert.equal(result.ok, false);
  assert.equal(result.status, 409);
});

test("rateMarshal is available only after ride end", () => {
  const api = createMemoryApi(createSeedData(baseDate));
  const futureBooking = api.createBooking({
    slotId: "slot-short-1",
    customerName: "Иван",
    phone: "+7 900 000-00-00",
    equipmentNeeded: false
  }).booking;
  const futureSlot = api.getBookings().find((booking) => booking.id === futureBooking.id).slot;
  const beforeStart = new Date(new Date(futureSlot.startsAt).getTime() - 10 * 60000);

  const futureResult = api.rateMarshal(futureBooking.id, 5, "", beforeStart);
  const completedResult = api.rateMarshal("booking-completed-demo", 5, "Отличный брифинг", baseDate);

  assert.equal(futureResult.ok, false);
  assert.equal(completedResult.ok, true);
});
