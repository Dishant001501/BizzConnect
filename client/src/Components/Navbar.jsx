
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
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const navbarRef = useRef(null);
  const menuButtonRef = useRef(null);
  const profileRef = useRef(null);
  const profileButtonRef = useRef(null);

  const {
    user,
    loading,
    isAuthenticated,
    isBusinessOwner,
    logout,
  } = useAuth();

  const closeMenus = () => {
    setMenuOpen(false);
    setProfileOpen(false);
  };

  // CLOSE MENUS ON ROUTE CHANGE

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.key]);

  // CLOSE PROFILE WHEN LOGGED OUT

  useEffect(() => {
    if (!isAuthenticated) {
      setProfileOpen(false);
    }
  }, [isAuthenticated]);

  // OUTSIDE CLICK AND ESCAPE KEY

  useEffect(() => {
    if (!menuOpen && !profileOpen) return;

    const handleOutsideClick = (event) => {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key !== "Escape") return;

      if (profileOpen) {
        setProfileOpen(false);
        profileButtonRef.current?.focus();
      } else if (menuOpen) {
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
  }, [menuOpen, profileOpen]);

  // RESET MENUS ON SCREEN SIZE CHANGE

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1001px)"
    );

    const handleResize = () => {
      setMenuOpen(false);
      setProfileOpen(false);
    };

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, []);

  // MOBILE MENU

  const toggleMenu = () => {
    setProfileOpen(false);
    setMenuOpen((previous) => !previous);
  };

  // PROFILE MENU

  const toggleProfile = () => {
    setMenuOpen(false);
    setProfileOpen((previous) => !previous);
  };

  // LOGOUT

  const handleLogout = () => {
    logout();
    closeMenus();

    navigate("/", {
      replace: true,
    });
  };

  return (
    <header className="navbar" ref={navbarRef}>

      {/* BRAND LOGO */}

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

      {/* MOBILE HAMBURGER */}

      <button
        ref={menuButtonRef}
        type="button"
        className={`navbar-toggle ${
          menuOpen ? "active" : ""
        }`}
        onClick={toggleMenu}
        aria-label={
          menuOpen
            ? "Close navigation menu"
            : "Open navigation menu"
        }
        aria-expanded={menuOpen}
        aria-controls="navbar-content"
      >
        <span className="hamburger-line" />
        <span className="hamburger-line" />
        <span className="hamburger-line" />
      </button>

      {/* NAVIGATION */}

      <div
        id="navbar-content"
        className={`navbar-content ${
          menuOpen ? "is-open" : ""
        }`}
      >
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
                `nav-link ${
                  isActive ||
                  (
                    link.path === "/" &&
                    location.pathname === "/home"
                  )
                    ? "active"
                    : ""
                }`
              }
              onClick={closeMenus}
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
      </div>

      {/* ACCOUNT ACTIONS */}

      <div className="navbar-actions">

        {!loading && (
          !isAuthenticated ? (

            /* PREMIUM SIGN IN BUTTON */

            <Link
              to="/login"
              className="navbar-signin-button"
              onClick={closeMenus}
              aria-label="Sign In"
            >
              <User
                size={17}
                strokeWidth={1.8}
                className="navbar-signin-icon"
                aria-hidden="true"
              />

              <span>Sign In</span>

              <ArrowUpRight
                size={16}
                strokeWidth={2}
                className="navbar-signin-arrow"
                aria-hidden="true"
              />
            </Link>

          ) : (

            /* LOGGED-IN USER */

            <div
              className="navbar-profile"
              ref={profileRef}
            >

              <button
                ref={profileButtonRef}
                type="button"
                className={`navbar-profile-button ${
                  profileOpen ? "profile-active" : ""
                }`}
                onClick={toggleProfile}
                aria-label="Account menu"
                aria-expanded={profileOpen}
                aria-controls="navbar-profile-dropdown"
                title="Your Account"
              >
                <User
                  size={20}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </button>

              {/* PROFILE DROPDOWN */}

              <div
                id="navbar-profile-dropdown"
                className="navbar-profile-dropdown"
                hidden={!profileOpen}
                role="group"
                aria-label="Account actions"
              >

                {/* USER INFORMATION */}

                <div className="navbar-profile-header">

                  <div className="navbar-profile-avatar">
                    {isBusinessOwner ? (
                      <Building2 size={21} />
                    ) : (
                      <User size={21} />
                    )}
                  </div>

                  <div className="navbar-profile-info">

                    <span
                      className="navbar-profile-name"
                      title={user?.name}
                    >
                      {user?.name || "Your Account"}
                    </span>

                    <span className="navbar-profile-role">
                      {isBusinessOwner
                        ? "Business Owner"
                        : "Normal User"}
                    </span>

                  </div>
                </div>

                {/* BUSINESS OWNER ACTION */}

                {isBusinessOwner && (
                  <div className="navbar-profile-business">

                    <Link
                      to="/list-your-business"
                      className="business-btn"
                      onClick={closeMenus}
                    >
                      <Building2
                        size={16}
                        aria-hidden="true"
                      />

                      List Your Business

                      <ArrowUpRight
                        size={15}
                        className="business-btn-arrow"
                        aria-hidden="true"
                      />
                    </Link>

                  </div>
                )}

                {/* LOGOUT */}

                <div className="navbar-profile-footer">

                  <button
                    type="button"
                    className="navbar-profile-logout"
                    onClick={handleLogout}
                  >
                    <LogOut
                      size={17}
                      aria-hidden="true"
                    />

                    Logout
                  </button>

                </div>

              </div>
            </div>
          )
        )}

      </div>

    </header>
  );
}

export default Navbar;
