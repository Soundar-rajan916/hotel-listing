import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            H
          </span>
          <span>Hotel Listing</span>
        </Link>
        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <nav
          className={`navbar-links ${menuOpen ? "open" : ""}`}
          aria-label="Primary navigation"
        >
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            Hotels
          </NavLink>
          <Link to="/hotels/new" className="nav-cta" onClick={closeMenu}>
            + Add Hotel
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
