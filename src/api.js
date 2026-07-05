import { addDays, createSeedData, toISODate } from "./data.js";

export const BOOKING_CANCEL_DEADLINE_MINUTES = 30;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeMemoryStorage(initialData) {
  let data = clone(initialData || createSeedData());
  return {
    load() {
      return clone(data);
    },
    save(nextData) {
      data = clone(nextData);
    },
    reset(nextData = createSeedData()) {
      data = clone(nextData);
    }
  };
}

export function createBrowserStorage(key = "apex-demo-v1") {
  return {
    load() {
      const raw = localStorage.getItem(key);
      if (!raw) {
        const seed = createSeedData();
        localStorage.setItem(key, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(raw);
    },
    save(data) {
      localStorage.setItem(key, JSON.stringify(data));
    },
    reset() {
      const seed = createSeedData();
      localStorage.setItem(key, JSON.stringify(seed));
    }
  };
}

export function createApi(storage = makeMemoryStorage()) {
  function load() {
    return storage.load();
  }

  function save(data) {
    storage.save(data);
  }

  function getSlotOccupancy(data, slotId) {
    return data.bookings.filter((booking) => booking.slotId === slotId && booking.status === "confirmed").length;
  }

  function getRentalOccupancy(data, slotId) {
    return data.bookings.filter(
      (booking) => booking.slotId === slotId && booking.status === "confirmed" && booking.equipmentNeeded
    ).length;
  }

  function getAvailableSeats(data, slot) {
    const capacity = Math.min(slot.freeKarts, slot.track.maxDrivers);
    return Math.max(0, capacity - getSlotOccupancy(data, slot.id));
  }

  function getAvailableRentalSets(data, slot) {
    const occupied = getRentalOccupancy(data, slot.id);
    return Math.max(0, Math.min(slot.rentalHelmetsFree, slot.rentalBalaclavasFree) - occupied);
  }

  function enrichSlot(data, slot) {
    return {
      ...slot,
      availableSeats: slot.status === "available" ? getAvailableSeats(data, slot) : 0,
      availableRentalSets: slot.status === "available" ? getAvailableRentalSets(data, slot) : 0,
      date: toISODate(new Date(slot.startsAt))
    };
  }

  return {
    reset(nextData) {
      storage.reset(nextData);
    },

    getSlots(filters = {}) {
      const data = load();
      const now = filters.now ? new Date(filters.now) : new Date();
      const defaultFrom = now;
      const defaultTo = addDays(now, 7);
      const from = new Date(filters.from || defaultFrom);
      const to = new Date(filters.to || defaultTo);
      const onlyAvailable = filters.onlyAvailable !== false;

      return data.slots
        .map((slot) => enrichSlot(data, slot))
        .filter((slot) => {
          const start = new Date(slot.startsAt);
          if (start < from || start > to) return false;
          if (slot.status !== "available") return false;
          if (filters.trackId && slot.track.id !== filters.trackId) return false;
          if (filters.date && slot.date !== filters.date) return false;
          if (onlyAvailable && slot.availableSeats < 1) return false;
          return true;
        })
        .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
    },

    getBookings() {
      const data = load();
      return data.bookings
        .map((booking) => {
          const slot = data.slots.find((item) => item.id === booking.slotId);
          const rating = data.ratings.find((item) => item.bookingId === booking.id);
          return { ...booking, slot: slot ? enrichSlot(data, slot) : null, rating: rating || null };
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },

    createBooking(payload) {
      const data = load();
      const slot = data.slots.find((item) => item.id === payload.slotId);
      const customerName = String(payload.customerName || "").trim();
      const phone = String(payload.phone || "").trim();

      if (!customerName || !phone) {
        return { ok: false, status: 400, error: "Укажите имя и телефон" };
      }

      if (!slot || slot.status !== "available") {
        return { ok: false, status: 409, error: "Слот недоступен для записи" };
      }

      if (getAvailableSeats(data, slot) < 1) {
        return { ok: false, status: 409, error: "Свободные карты закончились" };
      }

      if (payload.equipmentNeeded && getAvailableRentalSets(data, slot) < 1) {
        return { ok: false, status: 409, error: "Прокатная экипировка закончилась" };
      }

      const booking = {
        id: `booking-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        slotId: slot.id,
        customerName,
        phone,
        equipmentNeeded: Boolean(payload.equipmentNeeded),
        status: "confirmed",
        createdAt: new Date().toISOString()
      };

      data.bookings.push(booking);
      save(data);
      return { ok: true, status: 201, booking };
    },

    cancelBooking(bookingId, now = new Date()) {
      const data = load();
      const booking = data.bookings.find((item) => item.id === bookingId);
      if (!booking || booking.status !== "confirmed") {
        return { ok: false, status: 409, error: "Запись нельзя отменить" };
      }

      const slot = data.slots.find((item) => item.id === booking.slotId);
      const minutesBeforeStart = (new Date(slot.startsAt) - new Date(now)) / 60000;

      if (minutesBeforeStart < BOOKING_CANCEL_DEADLINE_MINUTES) {
        return {
          ok: false,
          status: 409,
          error: `Отмена доступна не позднее чем за ${BOOKING_CANCEL_DEADLINE_MINUTES} минут до старта`
        };
      }

      booking.status = "cancelled_by_client";
      booking.cancelledAt = new Date(now).toISOString();
      save(data);
      return { ok: true, status: 200, booking };
    },

    rateMarshal(bookingId, rating, comment = "", now = new Date()) {
      const data = load();
      const booking = data.bookings.find((item) => item.id === bookingId);
      const slot = booking ? data.slots.find((item) => item.id === booking.slotId) : null;
      const endTime = slot ? new Date(new Date(slot.startsAt).getTime() + slot.durationMinutes * 60000) : null;

      if (!booking || !slot || booking.status === "cancelled_by_center" || booking.status === "cancelled_by_client") {
        return { ok: false, status: 409, error: "Оценка недоступна для этой записи" };
      }

      if (endTime > new Date(now)) {
        return { ok: false, status: 409, error: "Оценить маршала можно после заезда" };
      }

      const normalizedRating = Number(rating);
      if (!Number.isInteger(normalizedRating) || normalizedRating < 1 || normalizedRating > 5) {
        return { ok: false, status: 400, error: "Оценка должна быть от 1 до 5" };
      }

      const existing = data.ratings.find((item) => item.bookingId === bookingId);
      if (existing) {
        existing.rating = normalizedRating;
        existing.comment = comment.trim();
      } else {
        data.ratings.push({
          id: `rating-${Date.now()}`,
          bookingId,
          marshalId: slot.marshal.id,
          rating: normalizedRating,
          comment: comment.trim(),
          createdAt: new Date(now).toISOString()
        });
      }

      booking.status = "completed";
      save(data);
      return { ok: true, status: 201 };
    }
  };
}

export function createMemoryApi(initialData = createSeedData()) {
  return createApi(makeMemoryStorage(initialData));
}
