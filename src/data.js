export function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function atDayTime(baseDate, dayOffset, hours, minutes = 0) {
  const date = addDays(baseDate, dayOffset);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function createSeedData(baseDate = new Date()) {
  const start = new Date(baseDate);
  start.setHours(0, 0, 0, 0);

  const slots = [
    {
      id: "slot-short-1",
      startsAt: atDayTime(start, 0, 18, 0),
      durationMinutes: 20,
      track: { id: "short", name: "Короткая", level: "Новичкам", maxDrivers: 8 },
      marshal: { id: "m-1", name: "Артем", rating: 4.9 },
      freeKarts: 5,
      rentalHelmetsFree: 5,
      rentalBalaclavasFree: 5,
      rentalPrice: 250,
      basePrice: 1400,
      status: "available"
    },
    {
      id: "slot-long-1",
      startsAt: atDayTime(start, 1, 19, 30),
      durationMinutes: 20,
      track: { id: "long", name: "Длинная", level: "Опытным", maxDrivers: 14 },
      marshal: { id: "m-2", name: "Ника", rating: 4.8 },
      freeKarts: 12,
      rentalHelmetsFree: 7,
      rentalBalaclavasFree: 7,
      rentalPrice: 250,
      basePrice: 1800,
      status: "available"
    },
    {
      id: "slot-short-2",
      startsAt: atDayTime(start, 2, 12, 0),
      durationMinutes: 15,
      track: { id: "short", name: "Короткая", level: "Новичкам", maxDrivers: 8 },
      marshal: { id: "m-3", name: "Максим", rating: 4.5 },
      freeKarts: 1,
      rentalHelmetsFree: 0,
      rentalBalaclavasFree: 0,
      rentalPrice: 250,
      basePrice: 1200,
      status: "available"
    },
    {
      id: "slot-long-2",
      startsAt: atDayTime(start, 4, 21, 0),
      durationMinutes: 20,
      track: { id: "long", name: "Длинная", level: "Опытным", maxDrivers: 14 },
      marshal: { id: "m-1", name: "Артем", rating: 4.9 },
      freeKarts: 0,
      rentalHelmetsFree: 4,
      rentalBalaclavasFree: 4,
      rentalPrice: 250,
      basePrice: 1800,
      status: "available"
    },
    {
      id: "slot-weather-cancelled",
      startsAt: atDayTime(start, 5, 16, 0),
      durationMinutes: 20,
      track: { id: "long", name: "Длинная", level: "Опытным", maxDrivers: 14 },
      marshal: { id: "m-4", name: "Леонид", rating: 4.3 },
      freeKarts: 10,
      rentalHelmetsFree: 10,
      rentalBalaclavasFree: 10,
      rentalPrice: 250,
      basePrice: 1800,
      status: "cancelled_by_center",
      cancellationReason: "Сильный дождь, трасса закрыта"
    },
    {
      id: "slot-completed-demo",
      startsAt: atDayTime(start, -1, 17, 30),
      durationMinutes: 20,
      track: { id: "short", name: "Короткая", level: "Новичкам", maxDrivers: 8 },
      marshal: { id: "m-5", name: "Даша", rating: 4.7 },
      freeKarts: 6,
      rentalHelmetsFree: 6,
      rentalBalaclavasFree: 6,
      rentalPrice: 250,
      basePrice: 1400,
      status: "available"
    }
  ];

  return {
    slots,
    bookings: [
      {
        id: "booking-cancelled-center",
        slotId: "slot-weather-cancelled",
        customerName: "Иван",
        phone: "+7 900 000-00-00",
        equipmentNeeded: true,
        status: "cancelled_by_center",
        cancellationReason: "Сильный дождь, трасса закрыта",
        createdAt: new Date(baseDate).toISOString()
      },
      {
        id: "booking-completed-demo",
        slotId: "slot-completed-demo",
        customerName: "Иван",
        phone: "+7 900 000-00-00",
        equipmentNeeded: false,
        status: "completed",
        createdAt: new Date(baseDate).toISOString()
      }
    ],
    ratings: []
  };
}

