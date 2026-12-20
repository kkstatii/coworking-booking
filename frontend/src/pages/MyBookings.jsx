import { useEffect, useState } from "react";

import api from "../api/axios";
import "../styles/my-bookings.css";

const statusLabels = {
  active: "Активно",
  cancelled: "Отменено",
};

function formatDate(date) {
  if (!date) return "";

  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

function getErrorMessage(error) {
  const data = error.response?.data;

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  return "Не удалось выполнить операцию. Попробуйте ещё раз.";
}

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelLoading, setCancelLoading] = useState(null);

  // Получение бронирований с сервера
  useEffect(() => {
    async function fetchBookings() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("bookings/");

        setBookings(response.data);
      } catch (fetchError) {
        console.error("Не удалось загрузить бронирования:", fetchError);
        setError(getErrorMessage(fetchError));
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, []);

  // Отмена бронирования через API
  async function cancelBooking(id) {
    const confirmed = window.confirm(
      "Вы действительно хотите отменить это бронирование?"
    );

    if (!confirmed) return;

    try {
      setCancelLoading(id);
      setError("");

      await api.post(`bookings/${id}/cancel/`);

      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === id
            ? { ...booking, status: "cancelled" }
            : booking
        )
      );
    } catch (cancelError) {
      console.error("Не удалось отменить бронирование:", cancelError);
      setError(getErrorMessage(cancelError));
    } finally {
      setCancelLoading(null);
    }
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
          <option value="active">Активные</option>
          <option value="cancelled">Отменённые</option>
        </select>
      </div>

      {error && (
        <div className="booking-error">
          {error}
        </div>
      )}

      <div className="bookings-list">
        {loading ? (
          <div className="bookings-empty">
            <h3>Загрузка бронирований...</h3>
          </div>
        ) : filteredBookings.length > 0 ? (
          filteredBookings.map((booking) => (
            <article className="booking-card" key={booking.id}>
              <div className="booking-card-main">
                <div className="booking-card-title">
                  <div>
                    <p className="booking-card-label">
                      ЗАБРОНИРОВАННЫЙ РЕСУРС
                    </p>
                    <h3>{booking.resource_name}</h3>
                  </div>

                  <span
                    className={`booking-status ${
                      booking.status === "active"
                        ? "confirmed"
                        : "cancelled"
                    }`}
                  >
                    {statusLabels[booking.status] || booking.status}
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
                      {booking.start_time} — {booking.end_time}
                    </strong>
                  </div>
                </div>

                {booking.comment && (
                  <p className="booking-card-comment">
                    <span>Комментарий:</span> {booking.comment}
                  </p>
                )}
              </div>

              {booking.status === "active" && (
                <div className="booking-card-actions">
                  <button
                    className="cancel-booking-button"
                    onClick={() => cancelBooking(booking.id)}
                    disabled={cancelLoading === booking.id}
                  >
                    {cancelLoading === booking.id
                      ? "Отмена..."
                      : "Отменить бронирование"}
                  </button>
                </div>
              )}
            </article>
          ))
        ) : (
          <div className="bookings-empty">
            <h3>Бронирований не найдено</h3>
            <p>
              {filter === "all"
                ? "У вас пока нет бронирований."
                : "Для выбранного фильтра пока нет записей."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;