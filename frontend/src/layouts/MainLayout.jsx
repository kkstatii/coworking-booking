import { Link, Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div>
      <header>
        <h2>Coworking Space</h2>

        <nav>
          <Link to="/catalog">Каталог</Link>{" | "}
          <Link to="/calendar">Календарь</Link>{" | "}
          <Link to="/my-bookings">Мои бронирования</Link>{" | "}
          <Link to="/profile">Профиль</Link>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;