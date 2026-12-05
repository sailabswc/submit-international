import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';
import './Login.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('admin@submit.local');
  const [password, setPassword] = useState('demo');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Demo workspace opened');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-container">
      <div className="login-showcase">
        <img
          src="/assets/brand/hero-modern-compliance.png"
          alt="SubMIT International promotional artwork showing a team reviewing a compliance dashboard."
          width="1672"
          height="941"
          fetchPriority="high"
        />
      </div>
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-header">
          <h1 id="login-title">SubMIT™ International</h1>
          <p>SA-iLabs™ Compliance &amp; Regulatory Intelligence</p>
        </div>
        <div style={{ margin: '0 0 22px', padding: '14px 16px', borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e3a8a' }}>
          <strong>Build 001.2 — Demo access</strong>
          <p style={{ margin: '6px 0 0', fontSize: 13 }}>Authentication is intentionally in demo mode while we complete the application modules. The local demo credentials are prefilled below.</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Demo email</label>
            <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={loading} />
          </div>
          <div className="form-group">
            <label htmlFor="password">Demo password</label>
            <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={loading} />
          </div>
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Opening workspace…' : 'Enter Demo Workspace'}
          </button>
        </form>
        <div className="login-footer">
          <p className="compliance-note">Emma-i™ AI Engine · International compliance workspace</p>
        </div>
      </section>
    </main>
  );
}
