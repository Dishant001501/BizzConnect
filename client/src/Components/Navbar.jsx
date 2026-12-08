import { useEffect, useRef, useState } from "react";

import {
  ArrowUpRight,
  LogOut,
  User,
  Building2,
} from "lucide-react";

import {
  NavLink,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../Context/AuthContext.jsx";
import "../Styles/Navbar.css";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Explore", path: "/explore" },
  { name: "Top Startups", path: "/top-startups" },
  { name: "PR Hub", path: "/pr-hub" },
  { name: "Problems", path: "/problems" },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const navbarRef = useRef(null);
  const menuButtonRef = useRef(null);

  const {
    user,
    loading,
    isAuthenticated,
    isBusinessOwner,
    logout,
  } = useAuth();

  // ========================================
  // CLOSE MENU ON ROUTE CHANGE
  // ========================================

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // ========================================
  // CLOSE MENU ON OUTSIDE CLICK OR ESCAPE
  // ========================================

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [menuOpen]);

  // ========================================
  // RESET MOBILE MENU ON DESKTOP
  // ========================================

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1001px)"
    );

    const handleResize = (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleResize
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/", { replace: true });
  };

  return (
    <header className="navbar" ref={navbarRef}>

      {/* BIZZCONNECT BRAND LOGO */}

      {/* BIZZCONNECT BRAND LOGO */}

      <div className="navbar-logo">
        <img
          src="/bizzconnect-logo.webp"
          alt="Bizzconnect"
          className="navbar-logo-image"
          width={1600}
          height={800}
          loading="eager"
          draggable={false}
        />
      </div>

      {/* MOBILE HAMBURGER BUTTON */}

      <button
        ref={menuButtonRef}
        type="button"
        className={`navbar-toggle ${menuOpen ? "active" : ""
          }`}
        onClick={() =>
          setMenuOpen((previous) => !previous)
        }
        aria-label={
          menuOpen
            ? "Close navigation menu"
            : "Open navigation menu"
        }
        aria-expanded={menuOpen}
        aria-controls="navbar-content"
      >
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
        <span className="hamburger-line"></span>
      </button>

      {/* NAVIGATION CONTENT */}

      <div
        id="navbar-content"
        className={`navbar-content ${menuOpen ? "is-open" : ""
          }`}
      >

        {/* NAVIGATION LINKS */}

        <nav
          className="navbar-menu"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                `nav-link ${isActive ||
                  (
                    link.path === "/" &&
                    location.pathname === "/home"
                  )
                  ? "active"
                  : ""
                }`
              }
              onClick={closeMenu}
            >
              <span className="nav-link-text">

                <span>{link.name}</span>

                <span aria-hidden="true">
                  {link.name}
                </span>

              </span>

              <ArrowUpRight
                size={15}
                className="mobile-nav-arrow"
                aria-hidden="true"
              />
            </NavLink>
          ))}
        </nav>

        {/* AUTHENTICATION ACTIONS */}

        {!loading && (
          <div className="navbar-actions">

            {!isAuthenticated ? (

              /* GUEST USER */

              <Link
                to="/login"
                className="signin-btn"
                onClick={closeMenu}
              >
                Sign In
              </Link>

            ) : (
              <>

                {/* LIST YOUR BUSINESS
                    ONLY FOR BUSINESS OWNERS */}

                {isBusinessOwner && (
                  <Link
                    to="/list-your-business"
                    className="business-btn"
                    onClick={closeMenu}
                  >
                    List Your Business
                    <ArrowUpRight size={14} />
                  </Link>
                )}

                {/* LOGGED-IN USER */}

                <div className="navbar-user">

                  <div className="navbar-user-icon">

                    {isBusinessOwner ? (
                      <Building2 size={17} />
                    ) : (
                      <User size={17} />
                    )}

                  </div>

                  <div className="navbar-user-info">

                    <span
                      className="navbar-user-name"
                      title={user?.name}
                    >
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
                  aria-label="Logout"
                  title="Logout"
                >
                  <LogOut size={17} />

                  <span className="mobile-logout-text">
                    Logout
                  </span>

                </button>

              </>
            )}

          </div>
        )}

      </div>

    </header>
  );
}

export default Navbar;