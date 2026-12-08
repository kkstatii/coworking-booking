
import { useEffect, useState } from "react";
import "../styles/my-bookings.css";

const STORAGE_KEY = "spaceBookings";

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

const statusLabels = {
  confirmed: "Подтверждено",
  pending: "Ожидает подтверждения",
  cancelled: "Отменено",
};

function formatDate(date) {
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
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

function MyBookings() {
  const [bookings, setBookings] = useState(getSavedBookings);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(bookings)
      );
    } catch (error) {
      console.error("Не удалось сохранить бронирования:", error);
    }
  }, [bookings]);

  function cancelBooking(id) {
    const confirmed = window.confirm(
      "Вы действительно хотите отменить это бронирование?"
    );

    if (!confirmed) return;

    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === id
          ? { ...booking, status: "cancelled" }
          : booking
      )
    );
  }

  const filteredBookings = bookings.filter((booking) => {
    if (filter === "all") return true;
    return booking.status === filter;
  });

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-heading">
        <p className="page-label">ЛИЧНЫЙ КАБИНЕТ</p>
        <h1>Мои бронирования</h1>
        <p className="page-description">
          Здесь вы можете просматривать свои бронирования и управлять ими.
        </p>
      </div>

      <div className="bookings-toolbar">
        <div>
          <h2>История бронирований</h2>
          <p>
            {filter === "all" ? "Всего записей" : "Найдено записей"}:{" "}
            {filteredBookings.length}
          </p>
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="bookings-filter"
        >
          <option value="all">Все бронирования</option>
          <option value="confirmed">Подтверждённые</option>
          <option value="pending">Ожидают подтверждения</option>
          <option value="cancelled">Отменённые</option>
        </select>
      </div>

      <div className="bookings-list">
        {filteredBookings.length > 0 ? (
          filteredBookings.map((booking) => (
            <article className="booking-card" key={booking.id}>
              <div className="booking-card-main">
                <div className="booking-card-title">
                  <div>
                    <p className="booking-card-label">
                      ЗАБРОНИРОВАННЫЙ РЕСУРС
                    </p>
                    <h3>{booking.resource}</h3>
                  </div>

                  <span className={`booking-status ${booking.status}`}>
                    {statusLabels[booking.status]}
                  </span>
                </div>

                <div className="booking-card-details">
                  <div>
                    <span>Дата</span>
                    <strong>{formatDate(booking.date)}</strong>
                  </div>

                  <div>
                    <span>Время</span>
                    <strong>
                      {booking.startTime} — {booking.endTime}
                    </strong>
                  </div>
                </div>

                {booking.comment && (
                  <p className="booking-card-comment">
                    <span>Комментарий:</span> {booking.comment}
                  </p>
                )}
              </div>

              {booking.status !== "cancelled" && (
                <div className="booking-card-actions">
                  <button
                    className="cancel-booking-button"
                    onClick={() => cancelBooking(booking.id)}
                  >
                    Отменить бронирование
                  </button>
                </div>
              )}
            </article>
          ))
        ) : (
          <div className="bookings-empty">
            <h3>Бронирований не найдено</h3>
            <p>Для выбранного фильтра пока нет записей.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
