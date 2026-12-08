import { useState } from 'react';

const STATUS_COLORS = {
  booked: '#0071e3',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6e6e73',
};

function formatDateDDMMYYYY(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const badgeColor = STATUS_COLORS[status] || '#6e6e73';

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 8).toFixed(2)),
      rotateY: Number((x * 8).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      className="appointment-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
      }}
    >
      <div className="card-header">
        <span className="appt-no">{appointmentNo}</span>
        <span className="pill-badge" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <div className="card-row">
        <span className="card-row-label">Doctor</span>
        <span className="card-row-val">{doctorName}</span>
      </div>

      <div className="card-row">
        <span className="card-row-label">Date</span>
        <span className="card-row-val">{formatDateDDMMYYYY(date)}</span>
      </div>

      <div className="card-row">
        <span className="card-row-label">Time Slot</span>
        <span className="card-row-val">{timeSlot}</span>
      </div>

      <div className="card-row">
        <span className="card-row-label">Visit Type</span>
        <span className="card-row-val">
          {visitType}
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </span>
      </div>

      <div className="card-row">
        <span className="card-row-label">Fee</span>
        <span className="card-row-val">₹{fee}</span>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          style={{ marginTop: '0.65rem', width: '100%' }}
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel Appointment
        </button>
      )}
    </div>
  );
}