import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  // Check if we're on explore page, posts page, resource pages, auth page, post page, create page, profile page, bookmarks page, admin page, account deactivated page, or following page
  const isExplorePage = location.pathname === '/explore';
  const isPostsPage = location.pathname === '/posts';
  const isResourcePage = ['/guidelines', '/terms', '/privacy', '/contact', '/auth'].includes(location.pathname);
  const isPostPage = location.pathname.startsWith('/post/');
  const isCreatePage = location.pathname === '/create' || location.pathname.startsWith('/edit/');
  const isProfilePage = location.pathname.startsWith('/profile/');
  const isBookmarksPage = location.pathname === '/bookmarks';
  const isAdminPage = location.pathname === '/admin' || location.pathname.startsWith('/admin/');
  const isAccountDeactivatedPage = location.pathname === '/account-deactivated';
  const isFollowingPage = location.pathname === '/following';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdownOpen(false);
  };

  // Handle Home link click - scroll to top
  const handleHomeClick = (e) => {
    setMobileMenuOpen(false);
    
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  // Handle Explore link click - scroll to top
  const handleExploreClick = (e) => {
    setMobileMenuOpen(false);
    
    if (location.pathname === '/explore') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  // Handle Posts link click - scroll to top (or redirect to login if not logged in)
  const handlePostsClick = (e) => {
    setMobileMenuOpen(false);
    
    if (location.pathname === '/posts') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  // Handle Profile link click - scroll to top if already on profile page
  const handleProfileClick = (e) => {
    setDropdownOpen(false);
    
    if (user && location.pathname === `/profile/${user.username}`) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  // Handle Create Post link click - scroll to top if already on create page
  const handleCreatePostClick = (e) => {
    setDropdownOpen(false);
    
    if (location.pathname === '/create') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  // Handle Bookmarks link click - scroll to top if already on bookmarks page
  const handleBookmarksClick = (e) => {
    setDropdownOpen(false);
    
    if (location.pathname === '/bookmarks') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  // Handle About link click
  const handleAboutClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);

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

  // Handle Sign In button click - always scroll to top
  const handleSignInClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    
    if (location.pathname === '/auth') {
      // Already on auth page, just scroll to top
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    } else {
      // Navigate to auth page
      navigate('/auth');
    }
  };

  return (
    <nav className={`navbar ${scrolled || isExplorePage || isPostsPage || isResourcePage || isPostPage || isCreatePage || isProfilePage || isBookmarksPage || isAdminPage || isAccountDeactivatedPage || isFollowingPage ? 'scrolled' : ''}`}>
      <div className="container">
        <div className="navbar-content">
          {/* Logo */}
          <Link to="/" className="navbar-logo" onClick={handleHomeClick}>
            <span className="logo-text-combined">
              <span className="logo-nimbus">Nimbus</span>
              <span className="logo-blogs-wave">Blogs</span>
            </span>
          </Link>

          {/* Center navigation links */}
          <div className={`navbar-links ${mobileMenuOpen ? 'active' : ''}`}>
            <Link to="/" onClick={handleHomeClick}>Home</Link>
            <Link to="/explore" onClick={handleExploreClick}>Explore</Link>
            <Link to="/posts" onClick={handlePostsClick}>Posts</Link>
            <a href="#about" onClick={handleAboutClick}>About</a>
          </div>

          {/* Right side actions */}
          <div className="navbar-actions">
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme} 
              className={`theme-toggle ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}
              aria-label="Toggle theme"
            >
              <div className="theme-icon-wrapper">
                <svg className="sun-icon" width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="5" fill="currentColor"/>
                  <line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <svg className="moon-icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              </div>
            </button>

            {user ? (
              <div className="user-menu">
                <button 
                  className="avatar-btn" 
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  {/* Static User Icon - No image loading! */}
                  <div className="user-icon-circle">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="currentColor"/>
                    </svg>
                  </div>
                  <span className="user-name">{user.username}</span>
                </button>

                {dropdownOpen && (
                  <div className="dropdown-menu">
                    <Link to={`/profile/${user.username}`} onClick={handleProfileClick}>
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path d="M9 9C11.0711 9 12.75 7.32107 12.75 5.25C12.75 3.17893 11.0711 1.5 9 1.5C6.92893 1.5 5.25 3.17893 5.25 5.25C5.25 7.32107 6.92893 9 9 9ZM9 10.5C6.00736 10.5 0.75 11.9989 0.75 15V16.5H17.25V15C17.25 11.9989 11.9926 10.5 9 10.5Z" fill="currentColor"/>
                      </svg>
                      Profile
                    </Link>
                    
                    {/* Only show Create Post and Bookmarks for non-admin users */}
                    {user.role !== 'admin' && (
                      <>
                        <Link to="/create" onClick={handleCreatePostClick}>
                          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                            <path d="M10.5 1.5H3C2.175 1.5 1.5075 2.175 1.5075 3L1.5 15C1.5 15.825 2.1675 16.5 2.9925 16.5H15C15.825 16.5 16.5 15.825 16.5 15V7.5L10.5 1.5ZM12 12H9.75V14.25H8.25V12H6V10.5H8.25V8.25H9.75V10.5H12V12ZM9.75 8.25V2.625L14.625 7.5H9.75Z" fill="currentColor"/>
                          </svg>
                          Create Post
                        </Link>

                        <Link to="/bookmarks" onClick={handleBookmarksClick}>
                          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                            <path d="M13.5 1.5H4.5C3.675 1.5 3.0075 2.175 3.0075 3L3 16.5L9 14.25L15 16.5V3C15 2.175 14.325 1.5 13.5 1.5Z" fill="currentColor"/>
                          </svg>
                          Bookmarks
                        </Link>
                      </>
                    )}
                    
                    {/* Admin Panel Link - Only visible to admin users */}
                    {user.role === 'admin' && (
                      <Link to="/admin" onClick={() => setDropdownOpen(false)} className="admin-link">
                        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                          <path d="M9 1.5L1.5 4.5V8.25C1.5 12.3 4.2 15.99 9 16.5C13.8 15.99 16.5 12.3 16.5 8.25V4.5L9 1.5ZM7.5 12.75L4.5 9.75L5.4375 8.8125L7.5 10.875L12.5625 5.8125L13.5 6.75L7.5 12.75Z" fill="currentColor"/>
                        </svg>
                        Admin Panel
                      </Link>
                    )}

                    <button onClick={handleLogout}>
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                        <path d="M6.75 13.5L5.6925 12.4425L8.8825 9.25H0.75V7.75H8.8825L5.6925 4.5575L6.75 3.5L11.75 8.5L6.75 13.5ZM14.25 15.5H8.5V14H14.25V2H8.5V0.5H14.25C14.6478 0.5 14.9894 0.658035 15.2747 0.974107C15.5601 1.29018 15.7023 1.64881 15.6933 2.05L15.75 13.95C15.75 14.3478 15.592 14.6894 15.2759 14.9747C14.9598 15.2601 14.6012 15.4023 14.2 15.3933L14.25 15.5Z" fill="currentColor"/>
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={handleSignInClick} className="btn btn-primary">
                Sign In
              </button>
            )}

            <button 
              className="mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
