import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NavBar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <Link to="/" className="navbar-logo">
          <svg className="brand-icon" aria-hidden="true" viewBox="0 0 32 32">
            <path d="M5 11h22v16H5z" fill="currentColor" opacity=".18" />
            <path d="M5 11h22v16H5z" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m5 11 2-6 22 3-2 6z" fill="currentColor" />
            <path d="m11 6 3 6m5-5 3 6" fill="none" stroke="#fffdfa" strokeWidth="2" />
            <path d="m14 16 7 3.5-7 3.5z" fill="currentColor" />
          </svg>
          Reels Review
        </Link>
        <div className="navbar-links">
          <Link to="/">Movies</Link>
          <Link to="/reviews">Reviews</Link>
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            aria-pressed={theme === 'dark'}
          >
            <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
            {theme === 'light' ? 'Dark mode' : 'Light mode'}
          </button>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              {user.role === 'user' && <Link to="/bookings">My bookings</Link>}
              <Link to="/profile">Profile</Link>
              {user.role === 'admin' && <Link to="/admin">Admin</Link>}
              <span className="nav-welcome">Hi, {user.name}</span>
              <button className="button secondary compact" onClick={logout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/signin">Sign in</Link>
              <Link className="button primary compact" to="/signup">Join</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default NavBar;
