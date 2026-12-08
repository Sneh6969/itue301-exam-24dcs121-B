const STATUS_STYLE_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
};

const formatDateDDMMYYYY = (rawDate) => {
  if (!rawDate) return '--/--/----';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);

  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const badgeStyle = STATUS_STYLE_MAP[status] || {
    backgroundColor: '#f1f5f9',
    color: '#334155',
  };

  return (
    <article className="appointment-card">
      <div className="card-top">
        <div>
          <span className="appt-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>

        <div className="pill-row">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="card-meta-grid">
        <div>
          <span className="meta-label">Date</span>
          <span className="meta-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div>
          <span className="meta-label">Time Slot</span>
          <span className="meta-value">{timeSlot}</span>
        </div>
        <div>
          <span className="meta-label">Visit Type</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {visitType}
          </span>
        </div>
        <div>
          <span className="meta-label">Consultation Fee</span>
          <span className="meta-value">₹{fee}</span>
        </div>
      </div>

      <div className="card-footer">
        <span style={{ fontSize: '12.5px', color: '#6c7873' }}>
          {status === 'booked'
            ? 'Slot confirmed'
            : `Status: ${status}`}
        </span>

        {status === 'booked' && (
          <button
            type="button"
            className="btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

export default AppointmentCard;
