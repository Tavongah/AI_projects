import { Link, Outlet, useNavigate } from "react-router-dom";
import { clearToken, getToken } from "../lib/api";

export function PlatformLayout() {
  const navigate = useNavigate();
  const authed = Boolean(getToken());

  return (
    <>
      <nav className="nav container">
        <Link to="/">DUTS Platform</Link>
        {authed ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/website">Website</Link>
            <Link to="/services">Services</Link>
            <Link to="/bookings">Bookings</Link>
            <Link to="/data">Data Ownership</Link>
            <button
              className="btn btn-secondary"
              onClick={() => {
                clearToken();
                navigate("/login");
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Start free</Link>
          </>
        )}
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}
