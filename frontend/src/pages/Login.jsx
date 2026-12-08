
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../styles/auth.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Заполните все поля.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Введите корректный адрес электронной почты.");
      return;
    }

    // Демонстрационный вход.
    // Позже здесь будет запрос к backend.
    navigate("/catalog");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/login" className="auth-logo">
          SPACE.
        </Link>

        <div className="auth-heading">
          <p className="page-label">РАДЫ ВАС ВИДЕТЬ</p>
          <h1>Вход в систему</h1>
          <p>Войдите в аккаунт, чтобы продолжить работу.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email">
              Электронная почта
            </label>

            <input
              id="login-email"
              type="email"
              placeholder="example@mail.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">
              Пароль
            </label>

            <div className="password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Введите пароль"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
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

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button type="submit" className="auth-submit">
            Войти
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Ещё нет аккаунта?{" "}
            <Link to="/register">Зарегистрироваться</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
