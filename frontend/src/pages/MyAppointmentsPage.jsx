import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    const fetchMyAppointments = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load appointments');
        }

        const data = await res.json();
        if (!ignore) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchMyAppointments();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    const target = appointments.find(
      (appt) => appt.appointmentNo === appointmentNo
    );
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel appointment.');
      }

      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      setActionError(err.message || 'Unable to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <main className="page-shell">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        <div>
          <div className="eyebrow">PATIENT PORTAL</div>
          <h1 className="page-title" style={{ marginBottom: '6px' }}>
            My Appointments
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Track upcoming consultations, filter by status or visit mode, and
            cancel booked slots.
          </p>
        </div>

        <Link to="/book" className="btn-primary">
          + Book New Appointment
        </Link>
      </div>

      <section className="filter-bar" aria-label="Filter appointments">
        <div className="filter-group">
          <label className="form-label" htmlFor="filter-status">
            Status
          </label>
          <select
            id="filter-status"
            className="form-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="form-label" htmlFor="filter-visit-type">
            Visit Type
          </label>
          <select
            id="filter-visit-type"
            className="form-select"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </section>

      {actionError && (
        <div className="alert-error" style={{ marginBottom: '18px' }}>
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="loading-box">Loading your appointments…</div>
      ) : error ? (
        <div className="alert-error">{error}</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="surface-card" style={{ textAlign: 'center', padding: '40px' }}>
          <h3 style={{ marginTop: 0 }}>No appointments match your filter</h3>
          <p style={{ color: '#4b5752' }}>
            Try changing the filters above or book a new appointment slot.
          </p>
          <Link to="/book" className="btn-primary">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Assigned Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
};

export default MyAppointmentsPage;
