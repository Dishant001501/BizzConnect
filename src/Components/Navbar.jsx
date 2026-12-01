
import { Rocket, ArrowUpRight } from "lucide-react";
import { NavLink } from "react-router-dom";
import "../Styles/Navbar.css";

function Navbar() {
  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Explore", path: "/explore" },
    { name: "TopStartups", path: "/top-startups" },
    { name: "PR Hub", path: "/pr-hub" },
    { name: "Problems", path: "/problems" }
  ];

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
        <a href="#" className="business-btn">
          List Your Business
          <ArrowUpRight size={17} />
        </a>

        <a href="#" className="signin-btn">
          Sign In
        </a>
      </div>

    </header>
  );
}

export default Navbar;
