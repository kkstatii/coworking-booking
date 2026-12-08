
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "../styles/profile.css";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    firstName: "Александр",
    lastName: "Иванов",
    email: "alexander@example.com",
    phone: "+7 (900) 123-45-67",
  });

  const [formData, setFormData] = useState(user);
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setSuccess("");
  }

  function handleSave(event) {
    event.preventDefault();

    setUser(formData);
    setIsEditing(false);
    setSuccess("Изменения успешно сохранены!");
  }

  function handleCancel() {
    setFormData(user);
    setIsEditing(false);
    setSuccess("");
  }

  function handleLogout() {
    const confirmed = window.confirm(
      "Вы действительно хотите выйти из аккаунта?"
    );

    if (confirmed) {
      navigate("/login");
    }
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
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </div>

            <div>
              <h2>{user.firstName} {user.lastName}</h2>
              <p>{user.email}</p>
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
                  onClick={() => setIsEditing(true)}
                >
                  Редактировать
                </button>
              )}
            </div>

            <div className="profile-fields">
              <div className="profile-field">
                <label htmlFor="firstName">Имя</label>
                <input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="lastName">Фамилия</label>
                <input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="email">Электронная почта</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="phone">Телефон</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            {success && (
              <div className="profile-success">
                {success}
              </div>
            )}

            {isEditing && (
              <div className="profile-actions">
                <button type="submit" className="profile-save-button">
                  Сохранить изменения
                </button>

                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={handleCancel}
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
