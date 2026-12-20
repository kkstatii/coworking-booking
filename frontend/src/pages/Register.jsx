import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../api/axios";
import "../styles/auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    firstName: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Пароли не совпадают.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await api.post("auth/register/", {
        username: formData.username.trim(),
        first_name: formData.firstName.trim(),
        password: formData.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      navigate("/catalog");
    } catch (error) {
      const data = error.response?.data;

      if (data?.detail) {
        setError(data.detail);
      } else if (data && typeof data === "object") {
        const firstError = Object.values(data).flat()[0];
        setError(
          typeof firstError === "string"
            ? firstError
            : "Не удалось зарегистрироваться. Проверьте введённые данные."
        );
      } else {
        setError("Не удалось подключиться к серверу. Попробуйте позже.");
      }
    } finally {
      setIsLoading(false);
    }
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
              <label htmlFor="register-username">
                Логин <span className="required-star">*</span>
              </label>

              <input
                id="register-username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Придумайте логин"
                autoComplete="username"
                required
              />
            </div>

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
                placeholder="Не менее 8 символов"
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

          <button
            type="submit"
            className="auth-submit"
            disabled={isLoading}
          >
            {isLoading ? "Регистрация..." : "Создать аккаунт"}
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