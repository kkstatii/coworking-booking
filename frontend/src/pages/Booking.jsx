
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "../styles/booking.css";

const STORAGE_KEY = "spaceBookings";

const resources = [
  { id: 1, name: "Рабочее место №1", capacity: 1 },
  { id: 2, name: "Рабочее место №2", capacity: 1 },
  { id: 3, name: "Переговорная «Сириус»", capacity: 6 },
  { id: 4, name: "Переговорная «Орион»", capacity: 10 },
  { id: 5, name: "Конференц-зал", capacity: 30 },
  { id: 6, name: "Лекционный зал", capacity: 50 },
];

const initialBookings = [
  {
    id: 1,
    resource: "Рабочее место №1",
    date: "2026-12-09",
    startTime: "10:00",
    endTime: "12:00",
    status: "confirmed",
    comment: "",
  },
  {
    id: 2,
    resource: "Переговорная «Сириус»",
    date: "2026-12-10",
    startTime: "13:00",
    endTime: "15:00",
    status: "pending",
    comment: "Нужен проектор",
  },
  {
    id: 3,
    resource: "Конференц-зал",
    date: "2026-12-11",
    startTime: "11:00",
    endTime: "14:00",
    status: "confirmed",
    comment: "",
  },
  {
    id: 4,
    resource: "Переговорная «Орион»",
    date: "2026-12-05",
    startTime: "09:00",
    endTime: "11:00",
    status: "cancelled",
    comment: "",
  },
];

const timeOptions = [];

for (let hour = 8; hour <= 21; hour++) {
  for (const minute of ["00", "30"]) {
    if (hour === 21 && minute === "30") continue;

    timeOptions.push(
      `${String(hour).padStart(2, "0")}:${minute}`
    );
  }
}

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date) {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

function parseDate(value) {
  const match = value.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);

  if (!match) return "";

  const [, day, month, year] = match;

  const parsed = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() !== Number(month) - 1 ||
    parsed.getDate() !== Number(day)
  ) {
    return "";
  }

  return `${year}-${month}-${day}`;
}

function getSavedBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Не удалось прочитать бронирования:", error);
  }

  return initialBookings;
}

function Booking() {
  const location = useLocation();
  const navigate = useNavigate();

  const incomingResource = location.state?.resource;

  const initialResource =
    resources.find((item) => item.name === incomingResource)?.id.toString() || "";

  const incomingDate = location.state?.date || getToday();

  const initialDate = /^\d{4}-\d{2}-\d{2}$/.test(incomingDate)
    ? incomingDate
    : getToday();

  const [resource, setResource] = useState(initialResource);
  const [date, setDate] = useState(initialDate);
  const [dateDisplay, setDateDisplay] = useState(formatDate(initialDate));

  const [startTime, setStartTime] = useState(
    location.state?.startTime || "09:00"
  );

  const [endTime, setEndTime] = useState(
    location.state?.endTime || "10:00"
  );

  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const selectedResource = resources.find(
    (item) => item.id === Number(resource)
  );

  function handleSubmit(event) {
    event.preventDefault();

    setError("");

    if (!resource || !date || !startTime || !endTime) {
      setError("Заполните все обязательные поля.");
      return;
    }

    if (dateDisplay.length !== 10 || !parseDate(dateDisplay)) {
      setError("Введите корректную дату в формате ДД.ММ.ГГГГ.");
      return;
    }

    if (date < getToday()) {
      setError("Нельзя забронировать ресурс на прошедшую дату.");
      return;
    }

    if (endTime <= startTime) {
      setError("Время окончания должно быть позже времени начала.");
      return;
    }

    const currentBookings = getSavedBookings();

    const newBooking = {
      id: Date.now(),
      resource: selectedResource.name,
      date,
      startTime,
      endTime,
      status: "pending",
      comment: comment.trim(),
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([...currentBookings, newBooking])
      );

      navigate("/my-bookings");
    } catch (storageError) {
      console.error("Не удалось сохранить бронирование:", storageError);
      setError("Не удалось сохранить бронирование. Попробуйте ещё раз.");
    }
  }

  return (
    <div className="booking-page">
      <div className="booking-heading">
        <p className="page-label">БРОНИРОВАНИЕ ПРОСТРАНСТВА</p>
        <h1>Новое бронирование</h1>
        <p className="page-description">
          Заполните данные, чтобы забронировать подходящий ресурс.
        </p>
      </div>

      <div className="booking-layout">
        <form className="booking-form" onSubmit={handleSubmit}>
          <div className="booking-section">
            <h2>1. Выберите ресурс</h2>

            <div className="booking-field">
              <label htmlFor="booking-resource">
                Ресурс <span>*</span>
              </label>

              <select
                id="booking-resource"
                value={resource}
                onChange={(event) => setResource(event.target.value)}
                required
              >
                <option value="">Выберите ресурс</option>

                {resources.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — {item.capacity} чел.
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="booking-section">
            <h2>2. Укажите дату и время</h2>

            <div className="booking-field">
              <label htmlFor="booking-date">
                Дата бронирования <span>*</span>
              </label>

              <input
                id="booking-date"
                type="text"
                placeholder="ДД.ММ.ГГГГ"
                inputMode="numeric"
                maxLength="10"
                value={dateDisplay}
                onChange={(event) => {
                  const digits = event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 8);

                  let formatted = digits;

                  if (digits.length > 4) {
                    formatted =
                      digits.slice(0, 2) +
                      "." +
                      digits.slice(2, 4) +
                      "." +
                      digits.slice(4);
                  } else if (digits.length > 2) {
                    formatted =
                      digits.slice(0, 2) +
                      "." +
                      digits.slice(2);
                  }

                  setDateDisplay(formatted);
                  setDate(parseDate(formatted));
                }}
                required
              />
            </div>

            <div className="booking-time-fields">
              <div className="booking-field">
                <label htmlFor="booking-start">
                  Время начала <span>*</span>
                </label>

                <select
                  id="booking-start"
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                  required
                >
                  <option value="">Выберите время</option>

                  {timeOptions.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>

              <div className="booking-field">
                <label htmlFor="booking-end">
                  Время окончания <span>*</span>
                </label>

                <select
                  id="booking-end"
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                  required
                >
                  <option value="">Выберите время</option>

                  {timeOptions.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="booking-section">
            <h2>3. Дополнительная информация</h2>

            <div className="booking-field">
              <label htmlFor="booking-comment">
                Комментарий
              </label>

              <textarea
                id="booking-comment"
                placeholder="Например, необходим проектор или дополнительное оборудование..."
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows="4"
              />
            </div>
          </div>

          {error && (
            <div className="booking-error">
              {error}
            </div>
          )}

          <button type="submit" className="booking-submit">
            Забронировать
          </button>
        </form>

        <aside className="booking-info">
          <h2>Информация</h2>

          <p>
            Перед оформлением бронирования проверьте выбранную дату и время.
          </p>

          <div className="booking-info-item">
            <span>Время работы</span>
            <strong>08:00–21:00</strong>
          </div>

          <div className="booking-info-item">
            <span>Минимальный интервал</span>
            <strong>30 минут</strong>
          </div>

          <div className="booking-info-item">
            <span>Подтверждение</span>
            <strong>После проверки доступности</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Booking;
