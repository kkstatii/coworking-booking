
import { NavLink, Outlet, Link } from "react-router-dom";

function MainLayout() {
  return (
    <div>
      <header className="header">
        <Link to="/catalog" className="logo">
          SPACE.
        </Link>

        <nav className="navigation">
          <NavLink to="/catalog">Каталог</NavLink>
          <NavLink to="/calendar">Календарь</NavLink>
          <NavLink to="/booking">Бронирование</NavLink>
          <NavLink to="/my-bookings">Мои бронирования</NavLink>
          <NavLink to="/profile">Профиль</NavLink>
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
