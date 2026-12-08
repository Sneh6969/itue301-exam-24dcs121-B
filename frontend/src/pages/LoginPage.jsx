import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const LoginPage = () => {
  const { login, token, role } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, phone, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }

      if (mode === 'register') {
        setSuccessMsg('Account created! Please sign in with your credentials.');
        setMode('login');
        setPassword('');
      } else {
        login(data.user, data.token);
        navigate(data.user?.role === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <section className="page-shell">
        <div className="hero-grid">
          <div>
            <div className="eyebrow">CLINIC APPOINTMENT PLATFORM</div>
            <h1 className="hero-heading">
              Smart, Clash-Free Clinic Slot Booking
            </h1>
            <p className="page-subtitle">
              Keep every clinic visit organised—from instant doctor discovery and
              conflict-free time slots to real-time visit tracking and automated
              patient reminders.
            </p>

            <div className="promo-pill">
              <strong>Zero Double-Bookings. Instant Directory Speed.</strong>
              <span>
                In-memory doctor caching &amp; server-validated slot locks keep
                morning rush bookings smooth.
              </span>
            </div>

            {token && (
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    navigate(role === 'doctor' ? '/doctor' : '/book')
                  }
                >
                  {role === 'doctor'
                    ? 'Go to Doctor Panel'
                    : 'Book an Appointment'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => navigate('/my-appointments')}
                >
                  View My Appointments
                </button>
              </div>
            )}
          </div>

          <div className="surface-card">
            <div className="tab-toggle">
              <button
                type="button"
                className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
                onClick={() => {
                  setMode('register');
                  setError('');
                  setSuccessMsg('');
                }}
              >
                Register Patient
              </button>
            </div>

            <form className="form-stack" onSubmit={handleSubmit}>
              {mode === 'register' && (
                <>
                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-name">
                      Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      className="form-input"
                      placeholder="Aarohi Patel"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="reg-phone">
                      Phone Number (10 digits)
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      className="form-input"
                      placeholder="9876543210"
                      pattern="\d{10}"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor="auth-email">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="form-input"
                  placeholder="patient@medislot.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="auth-password">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && <div className="alert-error">{error}</div>}
              {successMsg && <div className="alert-success">{successMsg}</div>}

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading
                  ? 'Please wait…'
                  : mode === 'login'
                  ? 'Sign In to MediSlot'
                  : 'Create Patient Account'}
              </button>
            </form>

            <div className="demo-box">
              <strong>Seeded Demo Logins:</strong>
              <div>Patient: patient@medislot.com / Patient@123</div>
              <div>Doctor: doctor@medislot.com / Doctor@123</div>
            </div>
          </div>
        </div>
      </section>

      <section className="workflow-section">
        <div className="workflow-inner">
          <div className="eyebrow">THE CONSULTATION WORKFLOW</div>
          <h2 className="page-title" style={{ fontSize: '32px' }}>
            One visit. Four connected steps.
          </h2>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            From slot reservation to consultation completion without phone
            registers.
          </p>

          <div className="workflow-box">
            <div className="workflow-steps">
              <div className="workflow-step">
                <div className="step-icon-wrap">
                  <span className="step-num">01</span>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="3" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                </div>
                <h4>Booked</h4>
                <p>Server locks date &amp; slot</p>
              </div>
              <div className="workflow-step">
                <div className="step-icon-wrap">
                  <span className="step-num">02</span>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                </div>
                <h4>Checked-In</h4>
                <p>Patient arrives at clinic</p>
              </div>
              <div className="workflow-step">
                <div className="step-icon-wrap">
                  <span className="step-num">03</span>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
                  </svg>
                </div>
                <h4>In-Consultation</h4>
                <p>In-person or video visit</p>
              </div>
              <div className="workflow-step">
                <div className="step-icon-wrap">
                  <span className="step-num">04</span>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <h4>Completed</h4>
                <p>Visit wrapped &amp; recorded</p>
              </div>
            </div>
          </div>

          <div className="feature-columns">
            <div className="feature-col">
              <h4>20% Video Savings</h4>
              <p>
                Book online video consultations at 80% of the doctor&apos;s
                in-person consultation fee, calculated securely on the server.
              </p>
            </div>
            <div className="feature-col">
              <h4>Fast Morning Directory</h4>
              <p>
                Doctor listings are served from in-memory cache with automatic
                invalidation whenever availability changes.
              </p>
            </div>
            <div className="feature-col">
              <h4>Async SMS Reminders</h4>
              <p>
                Non-blocking background event listeners dispatch reminders after
                booking without delaying your confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
