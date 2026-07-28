import { Link, Outlet, useNavigate } from "react-router-dom";
import { clearToken, getToken } from "../lib/api";

export function PlatformLayout() {
  const navigate = useNavigate();
  const authed = Boolean(getToken());

  return (
    <div className="platform-shell">
      <nav className="nav container platform-nav">
        <Link to="/" className="platform-brand">
          DUTS
        </Link>
        {authed ? (
          <>
            <Link to="/onboarding">Create</Link>
            <Link to="/website">Website</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/services">Services</Link>
            <Link to="/bookings">Bookings</Link>
            <Link to="/data">Data</Link>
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
    </div>
  );
}
