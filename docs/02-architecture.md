# Архитектура и схема данных

## Архитектурный план

```mermaid
flowchart LR
  Client["Мобильное клиентское приложение"] --> ApiClient["API client"]
  ApiClient --> Backend["Существующий backend black box"]
  Backend --> Schedule["Расписание, слоты, маршалы"]
  Backend --> Bookings["Брони"]
  Backend --> Ratings["Оценки маршалов"]
```

В учебной реализации backend заменен на mock API в `src/api.js`. Контракт и поведение совпадают с ожидаемой границей интеграции: клиент не создает расписание, не редактирует маршалов и не гарантирует транзакционность бронирования.

## Основные модули

- `src/main.js` - UI, навигация, обработка форм.
- `src/api.js` - mock API и бизнес-правила клиента.
- `src/data.js` - демо-данные.
- `test/api.test.mjs` - автотесты сценариев.

## API контракт

### `GET /slots`

Параметры:

- `from` - начало периода.
- `to` - конец периода.
- `trackId` - `short` или `long`.
- `date` - конкретная дата.
- `onlyAvailable` - показывать только слоты с местами.

Ответ:

```json
{
  "id": "slot-short-1",
  "startsAt": "2026-07-05T18:00:00.000Z",
  "durationMinutes": 20,
  "track": { "id": "short", "name": "Короткая", "level": "Новичкам", "maxDrivers": 8 },
  "marshal": { "id": "m-1", "name": "Артем", "rating": 4.9 },
  "basePrice": 1400,
  "rentalPrice": 250,
  "availableSeats": 5,
  "availableRentalSets": 5,
  "rentalHelmetsFree": 5,
  "rentalBalaclavasFree": 5,
  "status": "available"
}
```

### `POST /bookings`

Запрос:

```json
{
  "slotId": "slot-short-1",
  "customerName": "Иван",
  "phone": "+7 900 000-00-00",
  "equipmentNeeded": true
}
```

Успех: `201 Created`.

Ошибка валидации: `400 Bad Request`, если не переданы имя или телефон.

Конфликт: `409 Conflict`, если мест нет, слот отменен или прокатная экипировка закончилась.

### `GET /bookings`

Возвращает список броней клиента со связанным слотом и рейтингом, если он уже оставлен.

### `POST /bookings/{id}/cancel`

Отменяет бронь клиентом, если до старта не меньше 30 минут.

### `POST /bookings/{id}/rating`

Принимает оценку маршала от 1 до 5 после завершения заезда.

## Сущности

```mermaid
erDiagram
  SLOT ||--o{ BOOKING : has
  SLOT }o--|| MARSHAL : assigned
  BOOKING ||--o| RATING : receives

  SLOT {
    string id
    datetime startsAt
    number durationMinutes
    string status
    number freeKarts
    number rentalHelmetsFree
    number rentalBalaclavasFree
    number availableRentalSets
    number basePrice
    number rentalPrice
  }

  BOOKING {
    string id
    string slotId
    string customerName
    string phone
    boolean equipmentNeeded
    string status
    datetime createdAt
  }

  MARSHAL {
    string id
    string name
    number rating
  }

  RATING {
    string id
    string bookingId
    string marshalId
    number rating
    string comment
  }
```

## Промпты

```text
Предложи архитектурный план и схему данных/API для MVP клиентского приложения записи на заезды в картинг-центр. Учитывай, что расписание, маршалы и атомарная проверка брони уже реализованы в существующем backend.
```
