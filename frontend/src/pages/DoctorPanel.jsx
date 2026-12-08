import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { role, token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiClient
      .get('/doctors')
      .then((res) => setDoctors(res.data.doctors || []))
      .catch(() => setError('Unable to load doctor directory.'));
  }, []);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const toggleAvailability = async (id) => {
    setMessage('');
    setError('');
    try {
      const res = await apiClient.patch(
        `/doctors/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.doctor;
      setDoctors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
      setMessage(`Updated availability for ${updated.name} (cache invalidated)`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability');
    }
  };

  return (
    <div>
      <div className="page-hero">
        <div className="page-eyebrow">Clinical Command Center</div>
        <h1 className="page-title">Doctor Panel</h1>
        <p className="page-subtitle">
          Manage specialist availability and patient consultation status transitions
          (booked → checked-in → in-consultation → completed).
        </p>
      </div>

      <div className="glass-card">
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>
          Specialist Availability Controls
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {doctors.map((doc) => (
            <div
              key={doc._id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.2rem',
                borderRadius: '18px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div>
                <strong style={{ fontSize: '1rem' }}>{doc.name}</strong>
                <div style={{ fontSize: '0.85rem', color: '#a1a1aa' }}>
                  {doc.specialization} · ₹{doc.consultationFee}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <span
                  className={`led-badge ${doc.isAvailable ? 'available' : 'unavailable'}`}
                >
                  <span className={`led-dot ${doc.isAvailable ? 'green' : 'red'}`} />
                  {doc.isAvailable ? 'Available' : 'Unavailable'}
                </span>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => toggleAvailability(doc._id)}
                >
                  Toggle
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}