import { createApi, createBrowserStorage } from "./api.js";
import { toISODate } from "./data.js";

const api = createApi(createBrowserStorage());

const elements = {
  tabs: document.querySelectorAll(".tab"),
  slotsView: document.querySelector("#slotsView"),
  bookingsView: document.querySelector("#bookingsView"),
  slotsList: document.querySelector("#slotsList"),
  bookingsList: document.querySelector("#bookingsList"),
  filtersForm: document.querySelector("#filtersForm"),
  dateFilter: document.querySelector("#dateFilter"),
  trackFilter: document.querySelector("#trackFilter"),
  availableOnlyFilter: document.querySelector("#availableOnlyFilter"),
  bookingDialog: document.querySelector("#bookingDialog"),
  bookingForm: document.querySelector("#bookingForm"),
  bookingSlotTitle: document.querySelector("#bookingSlotTitle"),
  selectedSlotId: document.querySelector("#selectedSlotId"),
  customerName: document.querySelector("#customerName"),
  customerPhone: document.querySelector("#customerPhone"),
  equipmentNeeded: document.querySelector("#equipmentNeeded"),
  bookingPrice: document.querySelector("#bookingPrice"),
  confirmBookingButton: document.querySelector("#confirmBookingButton"),
  ratingDialog: document.querySelector("#ratingDialog"),
  ratingForm: document.querySelector("#ratingForm"),
  ratingBookingTitle: document.querySelector("#ratingBookingTitle"),
  ratingBookingId: document.querySelector("#ratingBookingId"),
  ratingComment: document.querySelector("#ratingComment"),
  confirmRatingButton: document.querySelector("#confirmRatingButton"),
  resetDataButton: document.querySelector("#resetDataButton"),
  toast: document.querySelector("#toast")
};

let slots = [];

function formatDateTime(value) {
  return new Intl.DateTimeFormat("ru-RU", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatMoney(value) {
  return new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 }).format(value);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  window.setTimeout(() => elements.toast.classList.remove("visible"), 2800);
}

function setActiveTab(tabName) {
  elements.tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.tab === tabName));
  elements.slotsView.classList.toggle("active", tabName === "slots");
  elements.bookingsView.classList.toggle("active", tabName === "bookings");
  if (tabName === "bookings") renderBookings();
}

function getSlotFilters() {
  return {
    date: elements.dateFilter.value,
    trackId: elements.trackFilter.value,
    onlyAvailable: elements.availableOnlyFilter.checked
  };
}

function slotCard(slot) {
  const total = slot.basePrice + slot.rentalPrice;
  const disabled = slot.availableSeats < 1;
  const rentalText = slot.availableRentalSets > 0 ? `${slot.availableRentalSets} комплектов` : "прокат закончился";
  return `
    <article class="slot-card">
      <div class="slot-main">
        <div>
          <p class="slot-date">${formatDateTime(slot.startsAt)}</p>
          <h3>${slot.track.name} трасса</h3>
          <p>${slot.track.level} · ${slot.durationMinutes} минут · маршал ${slot.marshal.name}</p>
        </div>
        <div class="seat-badge">${slot.availableSeats} мест</div>
      </div>
      <div class="slot-meta">
        <span>Заезд ${formatMoney(slot.basePrice)}</span>
        <span>Экипировка +${formatMoney(slot.rentalPrice)}</span>
        <span>Прокат: ${rentalText}</span>
      </div>
      <button class="primary-button" data-book-slot="${slot.id}" ${disabled ? "disabled" : ""}>Записаться</button>
    </article>
  `;
}

function renderSlots() {
  slots = api.getSlots(getSlotFilters());
  elements.slotsList.innerHTML = slots.length
    ? slots.map(slotCard).join("")
    : `<div class="empty-state">Пока нет доступных заездов</div>`;
}

function statusText(booking) {
  if (booking.status === "confirmed") return "Подтверждена";
  if (booking.status === "cancelled_by_client") return "Отменена клиентом";
  if (booking.status === "cancelled_by_center") return "Отменён центром";
  if (booking.status === "completed") return "Завершена";
  return booking.status;
}

function canCancel(booking) {
  if (booking.status !== "confirmed" || !booking.slot) return false;
  return (new Date(booking.slot.startsAt) - new Date()) / 60000 >= 30;
}

function canRate(booking) {
  if (!booking.slot || booking.status === "cancelled_by_center" || booking.status === "cancelled_by_client") return false;
  const endTime = new Date(new Date(booking.slot.startsAt).getTime() + booking.slot.durationMinutes * 60000);
  return endTime < new Date();
}

function bookingCard(booking) {
  const slot = booking.slot;
  const details = slot
    ? `${formatDateTime(slot.startsAt)} · ${slot.track.name} трасса · маршал ${slot.marshal.name}`
    : "Слот недоступен";
  const reason = booking.cancellationReason ? `<p class="warning">${booking.cancellationReason}</p>` : "";
  const rating = booking.rating ? `<p class="rating-note">Ваша оценка: ${booking.rating.rating}/5</p>` : "";
  const cancelButton = canCancel(booking)
    ? `<button class="secondary-button" data-cancel-booking="${booking.id}">Отменить</button>`
    : "";
  const rateButton = canRate(booking)
    ? `<button class="secondary-button" data-rate-booking="${booking.id}">Оценить маршала</button>`
    : "";

  return `
    <article class="booking-card">
      <div>
        <p class="slot-date">${details}</p>
        <h3>${statusText(booking)}</h3>
        <p>${booking.equipmentNeeded ? "Экипировка нужна" : "Со своей экипировкой"}</p>
        ${reason}
        ${rating}
      </div>
      <div class="booking-actions">${cancelButton}${rateButton}</div>
    </article>
  `;
}

function renderBookings() {
  const bookings = api.getBookings();
  elements.bookingsList.innerHTML = bookings.length
    ? bookings.map(bookingCard).join("")
    : `<div class="empty-state">У вас пока нет записей</div>`;
}

function openBookingDialog(slotId) {
  const slot = slots.find((item) => item.id === slotId);
  if (!slot) return;

  elements.selectedSlotId.value = slot.id;
  elements.bookingSlotTitle.textContent = `${slot.track.name}, ${formatDateTime(slot.startsAt)}`;
  elements.bookingPrice.textContent = `Итого с экипировкой: ${formatMoney(slot.basePrice + slot.rentalPrice)}`;
  elements.equipmentNeeded.checked = true;
  elements.bookingDialog.showModal();
}

function createBooking() {
  if (!elements.bookingForm.reportValidity()) return;

  const slot = slots.find((item) => item.id === elements.selectedSlotId.value);
  const result = api.createBooking({
    slotId: elements.selectedSlotId.value,
    customerName: elements.customerName.value,
    phone: elements.customerPhone.value,
    equipmentNeeded: elements.equipmentNeeded.checked
  });

  if (!result.ok) {
    showToast(result.error);
    return;
  }

  elements.bookingDialog.close();
  renderSlots();
  renderBookings();
  showToast(`Запись создана: ${slot.track.name} трасса`);
}

function openRatingDialog(bookingId) {
  const booking = api.getBookings().find((item) => item.id === bookingId);
  if (!booking || !booking.slot) return;

  elements.ratingBookingId.value = bookingId;
  elements.ratingBookingTitle.textContent = `Маршал ${booking.slot.marshal.name}`;
  elements.ratingComment.value = "";
  elements.ratingForm.elements.marshalRating.value = "5";
  elements.ratingDialog.showModal();
}

function submitRating() {
  const bookingId = elements.ratingBookingId.value;
  const rating = elements.ratingForm.elements.marshalRating.value;
  const comment = elements.ratingComment.value;
  const result = api.rateMarshal(bookingId, Number(rating), comment);
  showToast(result.ok ? "Спасибо за оценку" : result.error);
  if (result.ok) elements.ratingDialog.close();
  renderBookings();
}

elements.tabs.forEach((tab) => {
  tab.addEventListener("click", () => setActiveTab(tab.dataset.tab));
});

elements.filtersForm.addEventListener("input", renderSlots);

elements.slotsList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-book-slot]");
  if (button) openBookingDialog(button.dataset.bookSlot);
});

elements.confirmBookingButton.addEventListener("click", createBooking);

elements.equipmentNeeded.addEventListener("change", () => {
  const slot = slots.find((item) => item.id === elements.selectedSlotId.value);
  if (!slot) return;
  const total = slot.basePrice + (elements.equipmentNeeded.checked ? slot.rentalPrice : 0);
  elements.bookingPrice.textContent = `Итого: ${formatMoney(total)}`;
});

elements.bookingsList.addEventListener("click", (event) => {
  const cancelButton = event.target.closest("[data-cancel-booking]");
  const rateButton = event.target.closest("[data-rate-booking]");

  if (cancelButton) {
    const result = api.cancelBooking(cancelButton.dataset.cancelBooking);
    showToast(result.ok ? "Запись отменена" : result.error);
    renderSlots();
    renderBookings();
  }

  if (rateButton) openRatingDialog(rateButton.dataset.rateBooking);
});

elements.confirmRatingButton.addEventListener("click", submitRating);

elements.resetDataButton.addEventListener("click", () => {
  api.reset();
  elements.dateFilter.value = "";
  elements.trackFilter.value = "";
  elements.availableOnlyFilter.checked = true;
  renderSlots();
  renderBookings();
  showToast("Демо-данные сброшены");
});

elements.dateFilter.min = toISODate(new Date());
renderSlots();
renderBookings();
