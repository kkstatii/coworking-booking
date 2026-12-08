
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../styles/auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Пароль должен содержать не менее 6 символов.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Пароли не совпадают.");
      return;
    }

    // Демонстрационная регистрация.
    // Позже здесь будет запрос к backend.
    alert("Регистрация успешно завершена! Теперь войдите в систему.");

    navigate("/login");
  }

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <Link to="/login" className="auth-logo">
          SPACE.
        </Link>

        <div className="auth-heading">
          <p className="page-label">СОЗДАНИЕ АККАУНТА</p>
          <h1>Регистрация</h1>
          <p>Заполните данные, чтобы создать аккаунт.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="register-fields-row">
            <div className="auth-field">
              <label htmlFor="register-firstName">
                Имя <span className="required-star">*</span>
              </label>
              <input
                id="register-firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Ваше имя"
                autoComplete="given-name"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-lastName">
                Фамилия <span className="required-star">*</span>
              </label>
              <input
                id="register-lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Ваша фамилия"
                autoComplete="family-name"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="register-email">
              Электронная почта <span className="required-star">*</span>
            </label>
            <input
              id="register-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@mail.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-phone">
              Телефон <span className="required-star">*</span>
            </label>
            <input
              id="register-phone"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+7 (900) 123-45-67"
              autoComplete="tel"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-password">
              Пароль <span className="required-star">*</span>
            </label>
            <div className="password-wrapper">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Не менее 6 символов"
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Скрыть" : "Показать"}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="register-confirmPassword">
              Повторите пароль <span className="required-star">*</span>
            </label>
            <input
              id="register-confirmPassword"
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Повторите пароль"
              autoComplete="new-password"
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="auth-submit">
            Создать аккаунт
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Уже есть аккаунт?{" "}
            <Link to="/login">Войти</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
