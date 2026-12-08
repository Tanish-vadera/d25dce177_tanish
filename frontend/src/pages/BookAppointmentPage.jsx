import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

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

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    let ignore = false;
    async function fetchDoctors() {
      try {
        const res = await apiClient.get('/doctors');
        if (!ignore) {
          const list = res.data.doctors || [];
          setDoctors(list);
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError('Failed to load doctors list.');
        }
      } finally {
        if (!ignore) setLoadingDoctors(false);
      }
    }
    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derived during render from selected doctor and visitType (not stored in separate state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : '___';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await apiClient.post(
        '/appointments',
        { doctorId, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookedNo(res.data.appointment.appointmentNo);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div className="page-hero">
        <div className="page-eyebrow">New Consultation</div>
        <h1 className="page-title">Book an Appointment</h1>
        <p className="page-subtitle">
          Select a specialist, preferred date, and consultation mode.
        </p>
      </div>

      <div className="glass-card">
        {loadingDoctors && <p>Loading specialists...</p>}
        {error && <div className="alert alert-error">{error}</div>}
        {bookedNo && (
          <div className="alert alert-success">
            Appointment confirmed! Reference No: <strong>{bookedNo}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="doctor">Specialist</label>
            <select
              id="doctor"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Appointment Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="timeSlot">Time Slot</label>
            <div className="slot-grid" role="group" aria-label="Time Slot">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                  onClick={() => setTimeSlot(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="visitType">Visit Type</label>
            <div className="segmented-control">
              <button
                type="button"
                className={`segmented-btn ${visitType === 'in-person' ? 'active' : ''}`}
                onClick={() => setVisitType('in-person')}
              >
                In-Person (100%)
              </button>
              <button
                type="button"
                className={`segmented-btn ${visitType === 'video' ? 'active' : ''}`}
                onClick={() => setVisitType('video')}
              >
                Video Visit (20% Off)
              </button>
            </div>
          </div>

          <div className="fee-preview">
            <span>Payable fee:</span>
            <span>₹{payableFee}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || loadingDoctors}
          >
            {submitting ? 'Confirming Slot...' : 'Confirm Appointment'}
          </button>
        </form>
      </div>
    </div>
  );
}