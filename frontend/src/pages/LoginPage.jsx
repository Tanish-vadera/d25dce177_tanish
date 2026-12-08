import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isRegister) {
        await apiClient.post('/auth/register', { name, email, phone, password });
        setSuccessMsg('Account created. You can now sign in.');
        setIsRegister(false);
        setPassword('');
      } else {
        const res = await apiClient.post('/auth/login', { email, password });
        const { token, user } = res.data;
        login(token, user);
        if (user.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-grid">
      <section className="hero-showcase">
        <div className="page-eyebrow">MediSlot Clinical OS</div>
        <h1 className="hero-headline">
          Zero-clash hospital scheduling, engineered for speed.
        </h1>
        <p className="page-subtitle">
          Live specialist availability, atomic slot locking, and instant video or in-person
          consultations in one unified clinical interface.
        </p>

        <div className="holo-pass">
          <div className="pulse-line">
            <span className="led-dot green" />
            <span>LIVE CLINICAL QUEUE ACTIVE</span>
          </div>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            Real-Time Specialist Availability &amp; Fee Engine
          </div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Cached directory response with automatic 20% video consultation pricing and
            event-driven SMS reminders.
          </div>
        </div>

        <div className="bento-mini-grid">
          <div className="bento-tile">
            <strong>Atomic Conflict Lock</strong>
            <span>Prevents double-booking across identical doctor slots.</span>
          </div>
          <div className="bento-tile">
            <strong>20% Video Savings</strong>
            <span>Server-verified pricing for remote video visits.</span>
          </div>
        </div>
      </section>

      <section className="glass-card auth-card-fixed">
        <div className="segmented-control" style={{ marginBottom: '1.35rem' }}>
          <button
            type="button"
            className={`segmented-btn ${!isRegister ? 'active' : ''}`}
            onClick={() => {
              setIsRegister(false);
              setError('');
              setSuccessMsg('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`segmented-btn ${isRegister ? 'active' : ''}`}
            onClick={() => {
              setIsRegister(true);
              setError('');
              setSuccessMsg('');
            }}
          >
            New Patient
          </button>
        </div>

        <h2 style={{ marginBottom: '1rem', fontSize: '1.35rem', letterSpacing: '-0.02em' }}>
          {isRegister ? 'Create Patient Account' : 'Welcome back'}
        </h2>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Aarav Shah"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone (10 digits)</label>
                <input
                  id="phone"
                  type="text"
                  pattern="\d{10}"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="patient@medislot.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.4rem' }}
            disabled={loading}
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </section>
    </div>
  );
}