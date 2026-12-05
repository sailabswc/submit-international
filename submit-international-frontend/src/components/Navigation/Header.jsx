import { useState } from 'react';
import './Header.css';
import { getNavigationText } from '../../i18n/africaLocales';

export default function Header({ onMenuClick, user, onLogout }) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const labels = getNavigationText(user?.preferredLocale || 'en-ZA');

  return (
    <header className="header">
      <div className="header-left">
        <button
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>
        <h1 className="header-title">SubMIT™ International</h1>
      </div>

      <div className="header-right">
        <div className="notification-bell">
          <span className="bell-icon">🔔</span>
          <span className="badge">1</span>
        </div>

        <div className="user-menu-container">
          <button
            className="user-button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            aria-label={labels.profile}
          >
            <span className="user-avatar">👤</span>
            <span className="user-name">{user?.email || 'User'}</span>
          </button>

          {showUserMenu && (
            <div className="user-dropdown">
              <a href="#profile" className="dropdown-item">{labels.profile}</a>
              <a href="#settings" className="dropdown-item">{labels.settings}</a>
              <hr />
              <button
                className="dropdown-item logout-btn"
                onClick={() => {
                  setShowUserMenu(false);
                  onLogout();
                }}
              >
                {labels.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
