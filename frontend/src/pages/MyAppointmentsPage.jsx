import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get('/appointments/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!ignore) {
          setAppointments(res.data.appointments || []);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (!ignore) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await apiClient.patch(
        `/appointments/${target._id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Unable to cancel appointment.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  const activeCount = appointments.filter((a) =>
    ['booked', 'checked-in', 'in-consultation'].includes(a.status)
  ).length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <div>
      <div className="page-hero">
        <div className="page-eyebrow">Patient Portal</div>
        <h1 className="page-title">My Appointments</h1>
        <p className="page-subtitle">
          Track upcoming visits, filter by consultation mode, or cancel booked slots.
        </p>
      </div>

      {!loading && !error && (
        <div className="kpi-strip">
          <div className="kpi-card">
            <div className="kpi-label">Total Bookings</div>
            <div className="kpi-value">{appointments.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Active / Upcoming</div>
            <div className="kpi-value" style={{ color: '#0071e3' }}>
              {activeCount}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Completed Visits</div>
            <div className="kpi-value" style={{ color: '#16a34a' }}>
              {completedCount}
            </div>
          </div>
        </div>
      )}

      <div className="filters-bar">
        <div>
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        <div>
          <label htmlFor="visitTypeFilter">Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>
      </div>

      {loading && <div className="glass-card">Loading appointments...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="glass-card">No appointments match the selected filters.</div>
      )}

      <div className="appointment-grid">
        {filteredAppointments.map((appt) => (
          <AppointmentCard
            key={appt._id}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name || 'Doctor'}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}