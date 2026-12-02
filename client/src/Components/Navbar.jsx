import {
  Rocket,
  ArrowUpRight,
  LogOut,
  User,
  Building2,
} from "lucide-react";

import {
  NavLink,
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../Context/AuthContext.jsx";

import "../Styles/Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const {
    user,
    loading,
    isAuthenticated,
    isBusinessOwner,
    logout,
  } = useAuth();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Explore", path: "/explore" },
    { name: "TopStartups", path: "/top-startups" },
    { name: "PR Hub", path: "/pr-hub" },
    { name: "Problems", path: "/problems" },
  ];

  // LOGOUT
  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="navbar">

      {/* LOGO */}
      <div className="navbar-logo">
        <Rocket size={25} />
        <span>BHARAT STARTUP</span>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="navbar-menu">
        {navLinks.map((link) => (
          <NavLink
            to={link.path}
            key={link.name}
            end={link.path === "/"}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="nav-link-text">
              <span>{link.name}</span>
              <span>{link.name}</span>
            </span>
          </NavLink>
        ))}
      </nav>

      {/* NAVBAR ACTIONS */}
      <div className="navbar-actions">

        {!loading && (
          <>
            {/* GUEST USER */}
            {!isAuthenticated && (
              <>
                <Link
                  to="/register"
                  className="business-btn"
                >
                  List Your Business
                  <ArrowUpRight size={17} />
                </Link>

                <Link
                  to="/login"
                  className="signin-btn"
                >
                  Sign In
                </Link>
              </>
            )}

            {/* LOGGED-IN USER */}
            {isAuthenticated && (
              <>
                {/* BUSINESS OWNER ONLY */}
                {isBusinessOwner && (
                  <button
                    type="button"
                    className="business-btn"
                    disabled
                    title="Business registration coming soon"
                  >
                    List Your Business
                    <ArrowUpRight size={17} />
                  </button>
                )}

                {/* USER INFORMATION */}
                <div className="navbar-user">

                  <div className="navbar-user-icon">
                    {isBusinessOwner ? (
                      <Building2 size={20} />
                    ) : (
                      <User size={20} />
                    )}
                  </div>

                  <div className="navbar-user-info">
                    <span className="navbar-user-name">
                      {user?.name}
                    </span>

                    <span className="navbar-user-role">
                      {isBusinessOwner
                        ? "Business Owner"
                        : "Normal User"}
                    </span>
                  </div>

                </div>

                {/* LOGOUT BUTTON */}
                <button
                  type="button"
                  className="navbar-logout-btn"
                  onClick={handleLogout}
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut size={20} />
                </button>
              </>
            )}
          </>
        )}

      </div>

    </header>
  );
}

export default Navbar;