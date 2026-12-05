import { NavLink } from 'react-router-dom';
import './Sidebar.css';
import { useAuthStore } from '../../stores/authStore';
import { getNavigationText } from '../../i18n/africaLocales';

const NAVIGATION_ITEMS = [
  { path: '/', label: 'Dashboard', icon: '\u{1F4CA}' },
  {
    label: 'Compliance',
    icon: '\u{2713}',
    submenu: [
      { path: '/compliance/cipc', label: 'CIPC' },
      { path: '/compliance/sars', label: 'SARS Tax' },
      { path: '/compliance/labour', label: 'Labour Law' },
      { path: '/compliance/ohs', label: 'OHS' },
      { path: '/compliance/popia', label: 'POPIA & PAIA' },
      { path: '/compliance/bbee', label: 'B-BBEE' },
      { path: '/compliance/fica', label: 'FICA' },
      { path: '/compliance/municipal', label: 'Municipal' },
      { path: '/compliance/industry', label: 'Industry & Sector' },
      { path: '/compliance/tax-engine', label: 'Tax Engine' },
    ],
  },
  { path: '/africa-expansion', label: 'Africa Expansion', icon: '\u{1F30D}' },
  { path: '/calendar', label: 'Calendar', icon: '\u{1F4C5}' },
  { path: '/filing-workflows', label: 'Filing Workflows', icon: '\u{1F4DD}' },
  { path: '/risk-analytics', label: 'Risk Analytics', icon: '\u{1F4C8}' },
  { path: '/maturity-roadmap', label: 'Maturity Roadmap', icon: '\u{1F3AF}' },
  { path: '/audit', label: 'Audit Report', icon: '\u{1F4CB}' },
  { path: '/industry-intel', label: 'Industry Intel', icon: '\u{1F3ED}' },
  { path: '/vault', label: 'Vault', icon: '\u{1F512}' },
  { path: '/integrations', label: 'Integrations', icon: '\u{1F50C}' },
  { path: '/whatsapp-alerts', label: 'WhatsApp Alerts', icon: '\u{1F4F1}' },
  { path: '/emma-i', label: 'Emma-i\u{2122} Chat', icon: '\u{1F916}' },
  { path: '/settings', label: 'Settings', icon: '\u{2699}' },
];

export default function Sidebar({ isOpen, onClose }) {
  const locale = useAuthStore((state) => state.user?.preferredLocale || 'en-ZA');
  const navText = getNavigationText(locale);
  const translatedLabels = { '/': navText.dashboard, '/africa-expansion': navText.africa, '/calendar': navText.calendar, '/filing-workflows': navText.filings, '/risk-analytics': navText.risk, '/maturity-roadmap': navText.roadmap, '/audit': navText.audit, '/industry-intel': navText.industry, '/vault': navText.vault, '/integrations': navText.integrations, '/whatsapp-alerts': navText.whatsapp, '/emma-i': navText.emma, '/settings': navText.settings };
  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🏢</span>
          <span className="logo-text">SubMIT™ International</span>
        </div>
        <button className="close-btn" onClick={onClose} aria-label="Close sidebar">
          ✕
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAVIGATION_ITEMS.map((item) => (
          <div key={item.label} className="nav-item-group">
            {item.submenu ? (
              <>
                <div className="nav-label">{item.icon} {navText.compliance}</div>
                <div className="submenu">
                  {item.submenu.map((sub) => (
                    <NavLink
                      key={sub.path}
                      to={sub.path}
                      className={({ isActive }) => `nav-link submenu-link${isActive ? ' active' : ''}`}
                      onClick={() => onClose()}
                    >
                      {sub.label}
                    </NavLink>
                  ))}
                </div>
              </>
            ) : (
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                onClick={() => onClose()}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="nav-label">{translatedLabels[item.path] || item.label}</span>
              </NavLink>
            )}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Powered by Emma-i™ AI</p>
        <p className="version">v0.1.0</p>
      </div>
    </aside>
  );
}
