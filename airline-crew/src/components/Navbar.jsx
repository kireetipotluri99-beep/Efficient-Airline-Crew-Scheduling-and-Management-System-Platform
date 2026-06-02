import { useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AppContext } from "../context/AppContext";

function Navbar() {
  const { user, setUser } = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    setUser(null);
    navigate("/");
  }

  function isActive(path) {
    return location.pathname === path ? "nav-link active" : "nav-link";
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">✈️ AirCrew Manager</div>
      <div className="navbar-links">
        <Link to="/dashboard" className={isActive("/dashboard")}>Dashboard</Link>
        <Link to="/crew" className={isActive("/crew")}>Crew Members</Link>
        <Link to="/schedule" className={isActive("/schedule")}>Schedule</Link>
        <Link to="/leave" className={isActive("/leave")}>Leave Requests</Link>
        <span className="nav-user">Hi, {user?.name}</span>
        <button onClick={handleLogout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
