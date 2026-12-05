import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import './SouthAfricaModuleGuard.css';

export default function SouthAfricaModuleGuard({ children, moduleName = 'This compliance module' }) {
  const countryCode = useAuthStore((state) => state.user?.preferredCountryCode || 'ZA');
  const userLocale = useAuthStore((state) => state.user?.preferredLocale || 'en-ZA');

  if (countryCode === 'ZA') return children;

  return (
    <section className="jurisdiction-guard" role="alert" aria-live="polite">
      <div className="jurisdiction-guard__eyebrow">JURISDICTION PROTECTION</div>
      <h1>{moduleName} is currently South Africa-specific</h1>
      <p>
        Your active compliance jurisdiction is <strong>{countryCode}</strong> and your interface locale is <strong>{userLocale}</strong>.
        This module currently contains South African rules and must not be used to calculate, prepare or submit obligations in another country.
      </p>
      <p>
        The selected country's profile is currently research-only. Its legal rates, thresholds, filing dates and penalties have not been approved for operational use.
      </p>
      <div className="jurisdiction-guard__actions">
        <Link to="/africa-expansion" className="jurisdiction-guard__primary">Open Africa jurisdiction profile</Link>
        <Link to="/settings" className="jurisdiction-guard__secondary">Change preferred jurisdiction</Link>
      </div>
    </section>
  );
}
