import { useState } from "react";


function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav>
      <div className="logo">
        <img src={Logo} alt="DriveLux Logo" />
        <h2>DriveLux</h2>
      </div>

      {/* Hamburger Button */}
      <button
        className="hamburger"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        {isOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Navigation Links */}
      <ul className={`navbar-links ${isOpen ? "active" : ""}`}>
        <li>
          <a href="#about" onClick={() => setIsOpen(false)}>
            About Us
          </a>
        </li>
        <li>
          <a href="#cars" onClick={() => setIsOpen(false)}>
            All Cars
          </a>
        </li>
        <li>
          <a href="#contact" onClick={() => setIsOpen(false)}>
            Contact
          </a>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;