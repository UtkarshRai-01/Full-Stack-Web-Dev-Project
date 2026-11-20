import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaGithub, FaLinkedin, FaEnvelope } from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6'; // ✅ NEW: X (Twitter) icon from fa6
import './Footer.css';

const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleHomeClick = (e) => {
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    } else {
      // Navigate to home and scroll to top
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 0);
    }
  };

  const handleAboutClick = (e) => {
    e.preventDefault();

    if (location.pathname === '/') {
      // Already on home page, just scroll
      const aboutSection = document.getElementById('about');
      if (aboutSection) {
        const offset = 100; // Offset for fixed navbar
        const elementPosition = aboutSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    } else {
      // Navigate to home, then scroll
      navigate('/', { state: { scrollTo: 'about' } });
    }
  };

  const handleExploreClick = (e) => {
    e.preventDefault();
    navigate('/explore');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 0);
  };

  const handleWriteClick = (e) => {
    e.preventDefault();
    navigate('/create');
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 0);
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-logo">
              <span className="logo-nimbus">Nimbus</span>
              <span className="logo-blogs">Blogs</span>
            </h3>
            <p className="footer-description">
              A modern blogging platform where ideas take flight.
              <br />
              Share your thoughts with the world.
            </p>
            <div className="social-links">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <FaGithub />
              </a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X (formerly Twitter)">
                <FaXTwitter /> {/* ✅ UPDATED: X icon instead of Twitter */}
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <FaLinkedin />
              </a>
              <a href="mailto:contact@nimbusblogs.com" aria-label="Email">
                <FaEnvelope />
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/" onClick={handleHomeClick}>Home</Link></li>
              <li><Link to="/explore" onClick={handleExploreClick}>Explore</Link></li>
              <li><Link to="/create" onClick={handleWriteClick}>Write</Link></li>
              <li><a href="#about" onClick={handleAboutClick}>About Us</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Resources</h4>
            <ul>
              <li><Link to="/guidelines">Writing Guidelines</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Nimbus Blogs. All rights reserved.</p>
          <p>Made with ❤️ for writers and readers</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
