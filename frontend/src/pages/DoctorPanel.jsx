import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const NEXT_STATUS_LABEL = {
  booked: 'Check In Patient',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Mark Completed',
};

const DoctorPanel = () => {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;
    let ignore = false;

    const loadDoctorData = async () => {
      setLoading(true);
      setError('');
      try {
        const [docRes, apptRes] = await Promise.all([
          fetch(`${API_URL}/doctors`),
          fetch(`${API_URL}/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const docData = await docRes.json();
        const apptData = await apptRes.json();

        if (!ignore) {
          setDoctors(docData.doctors || []);
          setAppointments(apptData.appointments || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load doctor panel data.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDoctorData();
    return () => {
      ignore = true;
    };
  }, [token, role, logout, navigate]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleToggleAvailability = async (doctorId) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update status.');

      setDoctors((prev) =>
        prev.map((d) => (d._id === data.doctor._id ? data.doctor : d))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdvanceStatus = async (appointmentId) => {
    setError('');
    try {
      const res = await fetch(
        `${API_URL}/appointments/${appointmentId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to advance status.');

      setAppointments((prev) =>
        prev.map((a) => (a._id === data.appointment._id ? data.appointment : a))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page-shell">
      <div className="eyebrow">LAZY-LOADED DOCTOR WORKSPACE</div>
      <h1 className="page-title">Doctor Panel</h1>
      <p className="page-subtitle">
        Manage consultation queue status updates (booked → checked-in →
        in-consultation → completed) and toggle doctor availability.
      </p>

      {error && (
        <div className="alert-error" style={{ marginBottom: '20px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div className="loading-box">Loading clinic schedule…</div>
      ) : (
        <div className="hero-grid" style={{ gridTemplateColumns: '1.2fr 0.8fr' }}>
          <section className="surface-card">
            <h3 style={{ marginTop: 0 }}>Visit Status Updates</h3>
            {appointments.length === 0 ? (
              <p style={{ color: '#4b5752' }}>
                No patient appointments queued yet. Status transition controls
                will appear here once patients book slots.
              </p>
            ) : (
              <div className="form-stack" style={{ gap: '12px' }}>
                {appointments.map((appt) => {
                  const nextAction = NEXT_STATUS_LABEL[appt.status];
                  return (
                    <div
                      key={appt._id}
                      style={{
                        border: '1px solid #dce3de',
                        borderRadius: '12px',
                        padding: '14px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700 }}>
                          {appt.appointmentNo} · {appt.patientId?.name || 'Patient'}
                        </div>
                        <div style={{ fontSize: '13px', color: '#4b5752' }}>
                          {appt.doctorId?.name} ·{' '}
                          {new Date(appt.date).toLocaleDateString('en-GB')} ·{' '}
                          {appt.timeSlot} · <strong>{appt.status}</strong>
                        </div>
                      </div>

                      {nextAction ? (
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => handleAdvanceStatus(appt._id)}
                        >
                          {nextAction}
                        </button>
                      ) : (
                        <span
                          className="status-pill"
                          style={{ backgroundColor: '#f1f5f9', color: '#475569' }}
                        >
                          {appt.status}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="surface-card" style={{ background: '#faf9f5' }}>
            <h3 style={{ marginTop: 0 }}>Doctor Availability (Cache Invalidation)</h3>
            <div className="form-stack" style={{ gap: '12px' }}>
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    background: '#fff',
                    border: '1px solid #dce3de',
                    borderRadius: '12px',
                    padding: '12px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px' }}>
                      {doc.name}
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#4b5752' }}>
                      {doc.specialization} ·{' '}
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    Toggle
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default DoctorPanel;
