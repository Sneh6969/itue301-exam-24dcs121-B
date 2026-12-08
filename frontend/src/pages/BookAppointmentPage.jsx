import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const getTodayLocalISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const BookAppointmentPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayLocalISO());
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedInfo, setBookedInfo] = useState(null);

  useEffect(() => {
    let ignore = false;

    const loadDoctors = async () => {
      setDoctorsLoading(true);
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load doctors.');
        }
        if (!ignore) {
          const list = data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load doctors.');
        }
      } finally {
        if (!ignore) {
          setDoctorsLoading(false);
        }
      }
    };

    loadDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derive payable fee during render from selected doctor and visit type (not stored in state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedInfo(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not book appointment.');
      }

      setBookedInfo({
        appointmentNo: data.appointmentNo || data.appointment?.appointmentNo,
        fee: data.appointment?.fee ?? payableFee,
        doctorName:
          data.appointment?.doctorId?.name || selectedDoctor?.name || 'Doctor',
      });
    } catch (err) {
      setError(err.message || 'Could not book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="eyebrow">PATIENT BOOKING</div>
      <h1 className="page-title">Book an Appointment</h1>
      <p className="page-subtitle">
        Choose an available specialist, date, and 30-minute morning slot. Video
        consultations automatically receive a 20% fee discount.
      </p>

      <div className="hero-grid" style={{ gridTemplateColumns: '1fr 0.85fr' }}>
        <div className="surface-card">
          {doctorsLoading ? (
            <div className="loading-box">Loading available doctors…</div>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit}>
              <div className="form-field">
                <label className="form-label" htmlFor="book-doctor">
                  Select Doctor
                </label>
                <select
                  id="book-doctor"
                  className="form-select"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="">-- Choose a doctor --</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="book-date">
                  Appointment Date
                </label>
                <input
                  id="book-date"
                  type="date"
                  className="form-input"
                  min={getTodayLocalISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="book-slot">
                  Time Slot
                </label>
                <select
                  id="book-slot"
                  className="form-select"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="book-visit-type">
                  Visit Type
                </label>
                <select
                  id="book-visit-type"
                  className="form-select"
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  required
                >
                  <option value="in-person">In-Person Consultation (100%)</option>
                  <option value="video">Video Consultation (80% fee)</option>
                </select>
              </div>

              <div className="fee-banner">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '15px' }}>
                    Payable fee: ₹{payableFee !== null ? payableFee : '___'}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#4b5752' }}>
                    {visitType === 'video'
                      ? '20% video discount applied (rounded to nearest rupee)'
                      : 'Standard in-clinic consultation fee'}
                  </div>
                </div>
                <div className="fee-amount">
                  ₹{payableFee !== null ? payableFee : '___'}
                </div>
              </div>

              {error && <div className="alert-error">{error}</div>}

              {bookedInfo && (
                <div className="alert-success">
                  <div>
                    Appointment confirmed! Booking Reference:{' '}
                    <strong>{bookedInfo.appointmentNo}</strong>
                  </div>
                  <div style={{ marginTop: '6px', fontWeight: 500 }}>
                    {bookedInfo.doctorName} · Payable ₹{bookedInfo.fee} ·{' '}
                    <Link
                      to="/my-appointments"
                      style={{ textDecoration: 'underline', fontWeight: 700 }}
                    >
                      View in My Appointments →
                    </Link>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="btn-primary"
                disabled={submitting || !doctorId}
              >
                {submitting ? 'Confirming Slot…' : 'Confirm Appointment'}
              </button>
            </form>
          )}
        </div>

        <aside className="surface-card" style={{ background: '#faf9f5' }}>
          <div className="eyebrow">CLINIC DIRECTORY</div>
          <h3 style={{ marginTop: 0, marginBottom: '14px' }}>
            Doctors &amp; Availability
          </h3>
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
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14.5px' }}>
                    {doc.name}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#4b5752' }}>
                    {doc.specialization} · ₹{doc.consultationFee}
                  </div>
                </div>
                <span
                  className="status-pill"
                  style={
                    doc.isAvailable
                      ? { backgroundColor: '#dcfce7', color: '#15803d' }
                      : { backgroundColor: '#f1f5f9', color: '#475569' }
                  }
                >
                  {doc.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
};

export default BookAppointmentPage;
