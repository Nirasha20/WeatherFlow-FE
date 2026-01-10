import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import { FiMenu, FiX, FiUser, FiLogOut, FiLogIn, FiMoon, FiSun } from 'react-icons/fi';
import { WiDaySunny } from 'react-icons/wi';
import { useTheme } from '../../contexts/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { loginWithRedirect, logout, isAuthenticated, user, isLoading } = useAuth0();
  const { isDarkMode, toggleTheme } = useTheme();
  const location = useLocation();

  const toggleMenu = () => setIsOpen(!isOpen);

  const closeMenu = () => setIsOpen(false);

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <WiDaySunny className="logo-icon" />
          <span>WeatherFlow</span>
        </Link>

        <div className="menu-icon" onClick={toggleMenu}>
          {isOpen ? <FiX /> : <FiMenu />}
        </div>

        <ul className={isOpen ? 'nav-menu active' : 'nav-menu'}>
          <li className="nav-item">
            <Link to="/" className={`nav-link ${isActive('/')}`} onClick={closeMenu}>
              Home
            </Link>
          </li>
          {isAuthenticated && (
            <li className="nav-item">
              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`} onClick={closeMenu}>
                Dashboard
              </Link>
            </li>
          )}
          <li className="nav-item">
            <Link to="/analytics" className={`nav-link ${isActive('/analytics')}`} onClick={closeMenu}>
              Analytics
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/compare" className={`nav-link ${isActive('/compare')}`} onClick={closeMenu}>
              Compare
            </Link>
          </li>

          <li className="nav-item">
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              aria-label="Toggle theme"
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDarkMode ? <FiSun /> : <FiMoon />}
            </button>
          </li>

          {!isLoading && (
            <li className="nav-item">
              {isAuthenticated ? (
                <div className="user-menu">
                  <div className="user-info">
                    {user?.picture && (
                      <img src={user.picture} alt={user.name} className="user-avatar" />
                    )}
                    <span className="user-name">{user?.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      logout({ logoutParams: { returnTo: window.location.origin } });
                      closeMenu();
                    }}
                    className="btn btn-logout"
                  >
                    <FiLogOut /> Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    loginWithRedirect();
                    closeMenu();
                  }}
                  className="btn btn-login"
                >
                  <FiLogIn /> Login
                </button>
              )}
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
