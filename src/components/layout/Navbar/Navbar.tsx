import { useState } from "react";
import { useLocation } from "react-router-dom";

import "./Navbar.css";

import Container from "../../ui/Container";
import { site } from "../../../config/site";

export default function Navbar() {
  const { pathname } = useLocation();

  const [open, setOpen] = useState(false);

  if (pathname === "/") {
    return null;
  }

  return (
    <header className="navbar">
      <Container>
        <div className="navbar-container">
          <a
            href="/"
            className="navbar-logo"
            aria-label={`${site.business.name} Home`}
          >
            {site.business.name}
          </a>

          <button type="button" className="navbar-menu-toggle" aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(value => !value)}>{open ? "Close" : "Menu"}</button>
          <nav
            id="primary-navigation"
            className={`navbar-nav${open ? " navbar-nav-open" : ""}`}
            aria-label="Primary navigation"
          >
            <a href="/#services">Services</a>
            <a href="/more-about-robigo#pricing">Prices</a>
            <a href="/more-about-robigo#reviews">Reviews</a>
            <a href="https://wa.me/447777449931">WhatsApp</a>
          </nav>
        </div>
      </Container>
    </header>
  );
}
