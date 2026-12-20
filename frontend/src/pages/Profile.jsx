import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api/axios";
import "../styles/profile.css";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    username: "",
    first_name: "",
    is_admin: false,
  });

  const [formData, setFormData] = useState({
    first_name: "",
  });

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Получение данных профиля с сервера
  useEffect(() => {
    async function fetchProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("auth/me/");

        setUser(response.data);
        setFormData({
          first_name: response.data.first_name || "",
        });

        localStorage.setItem("user", JSON.stringify(response.data));
      } catch (profileError) {
        console.error("Не удалось загрузить профиль:", profileError);
        setError("Не удалось загрузить данные профиля.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  }

  // Сохранение имени через API
  async function handleSave(event) {
    event.preventDefault();

    if (!formData.first_name.trim()) {
      setError("Введите имя.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.patch("auth/me/", {
        first_name: formData.first_name.trim(),
      });

      setUser(response.data);

      setFormData({
        first_name: response.data.first_name || "",
      });

      localStorage.setItem("user", JSON.stringify(response.data));

      setIsEditing(false);
      setSuccess("Изменения успешно сохранены!");
    } catch (saveError) {
      console.error("Не удалось сохранить профиль:", saveError);

      const message = saveError.response?.data?.detail;

      setError(
        typeof message === "string"
          ? message
          : "Не удалось сохранить изменения. Попробуйте ещё раз."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setFormData({
      first_name: user.first_name || "",
    });

    setIsEditing(false);
    setSuccess("");
    setError("");
  }

  function handleLogout() {
    const confirmed = window.confirm(
      "Вы действительно хотите выйти из аккаунта?"
    );

    if (confirmed) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/login");
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-heading">
          <p className="page-label">ЛИЧНЫЙ КАБИНЕТ</p>
          <h1>Профиль пользователя</h1>
          <p className="page-description">
            Загрузка данных профиля...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-heading">
        <p className="page-label">ЛИЧНЫЙ КАБИНЕТ</p>
        <h1>Профиль пользователя</h1>
        <p className="page-description">
          Просматривайте и редактируйте информацию о себе.
        </p>
      </div>

      <div className="profile-layout">
        <section className="profile-card">
          <div className="profile-user">
            <div className="profile-avatar">
              {user.first_name?.charAt(0).toUpperCase() ||
                user.username?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h2>{user.first_name || user.username}</h2>
              <p>@{user.username}</p>
            </div>
          </div>

          <div className="profile-divider"></div>

          <form onSubmit={handleSave}>
            <div className="profile-form-heading">
              <h3>Личные данные</h3>

              {!isEditing && (
                <button
                  type="button"
                  className="profile-edit-button"
                  onClick={() => {
                    setIsEditing(true);
                    setSuccess("");
                    setError("");
                  }}
                >
                  Редактировать
                </button>
              )}
            </div>

            <div className="profile-fields">
              <div className="profile-field">
                <label htmlFor="first_name">Имя</label>

                <input
                  id="first_name"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  disabled={!isEditing || saving}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="username">Логин</label>

                <input
                  id="username"
                  name="username"
                  value={user.username}
                  disabled
                />
              </div>

              <div className="profile-field">
                <label>Тип аккаунта</label>

                <input
                  value={user.is_admin ? "Администратор" : "Пользователь"}
                  disabled
                />
              </div>
            </div>

            {success && (
              <div className="profile-success">
                {success}
              </div>
            )}

            {error && (
              <div className="booking-error">
                {error}
              </div>
            )}

            {isEditing && (
              <div className="profile-actions">
                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={saving}
                >
                  {saving ? "Сохранение..." : "Сохранить изменения"}
                </button>

                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Отмена
                </button>
              </div>
            )}
          </form>
        </section>

        <aside className="profile-sidebar">
          <h3>Аккаунт</h3>

          <p>
            Здесь хранится информация, используемая при оформлении бронирований.
          </p>

          <div className="profile-sidebar-divider"></div>

          <button
            className="profile-logout-button"
            onClick={handleLogout}
          >
            Выйти из аккаунта
          </button>
        </aside>
      </div>
    </div>
  );
}

export default Profile;