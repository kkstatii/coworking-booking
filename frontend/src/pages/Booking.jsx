import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import api from "../api/axios";
import "../styles/booking.css";

const timeOptions = [];

for (let hour = 8; hour <= 21; hour++) {
  for (const minute of ["00", "30"]) {
    if (hour === 21 && minute === "30") continue;

    timeOptions.push(`${String(hour).padStart(2, "0")}:${minute}`);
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

function getErrorMessage(error) {
  const data = error.response?.data;

  if (!data) {
    return "Не удалось связаться с сервером. Проверьте подключение.";
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data === "object") {
    const firstError = Object.values(data).flat()[0];

    if (firstError) {
      return String(firstError);
    }
  }

  return "Не удалось создать бронирование. Попробуйте ещё раз.";
}

function Booking() {
  const location = useLocation();
  const navigate = useNavigate();

  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const incomingDate = location.state?.date || getToday();

  const initialDate = /^\d{4}-\d{2}-\d{2}$/.test(incomingDate)
    ? incomingDate
    : getToday();

  const [resource, setResource] = useState(
    location.state?.resourceId
      ? String(location.state.resourceId)
      : ""
  );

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

  useEffect(() => {
    async function fetchResources() {
      try {
        const response = await api.get("resources/");
        const loadedResources = response.data;

        setResources(loadedResources);

        // Если пользователь пришёл из каталога или календаря,
        // выбираем переданный ресурс.
        if (location.state?.resourceId) {
          const exists = loadedResources.some(
            (item) => item.id === Number(location.state.resourceId)
          );

          if (exists) {
            setResource(String(location.state.resourceId));
          }
        } else if (location.state?.resource) {
          const foundResource = loadedResources.find(
            (item) => item.name === location.state.resource
          );

          if (foundResource) {
            setResource(String(foundResource.id));
          }
        }
      } catch (fetchError) {
        console.error("Не удалось загрузить ресурсы:", fetchError);
        setError("Не удалось загрузить список ресурсов.");
      } finally {
        setLoading(false);
      }
    }

    fetchResources();
  }, [location.state]);

  const selectedResource = resources.find(
    (item) => item.id === Number(resource)
  );

  async function handleSubmit(event) {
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

    const bookingData = {
      resource: Number(resource),
      date,
      start_time: startTime,
      end_time: endTime,
      comment: comment.trim(),
    };

    try {
      setSubmitting(true);

      await api.post("bookings/", bookingData);

      navigate("/my-bookings");
    } catch (bookingError) {
      console.error("Ошибка создания бронирования:", bookingError);
      setError(getErrorMessage(bookingError));
    } finally {
      setSubmitting(false);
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
                disabled={loading}
              >
                <option value="">
                  {loading ? "Загрузка ресурсов..." : "Выберите ресурс"}
                </option>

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

          <button
            type="submit"
            className="booking-submit"
            disabled={loading || submitting || resources.length === 0}
          >
            {submitting ? "Отправка..." : "Забронировать"}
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