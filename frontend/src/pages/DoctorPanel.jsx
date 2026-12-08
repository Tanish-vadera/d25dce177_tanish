import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { role, token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiClient
      .get('/doctors')
      .then((res) => setDoctors(res.data.doctors || []))
      .catch(() => {});
  }, []);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const toggleAvailability = async (id) => {
    setMessage('');
    try {
      const res = await apiClient.patch(
        `/doctors/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.doctor;
      setDoctors((prev) => prev.map((d) => (d._id === updated._id ? updated : d)));
      setMessage(`Updated availability for ${updated.name}`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update availability');
    }
  };

  return (
    <div className="card">
      <h2>Doctor Panel</h2>
      <p style={{ marginBottom: '1rem', color: '#475569' }}>
        Manage patient consultation status updates (booked → checked-in → in-consultation → completed) and doctor availability.
      </p>

      {message && <div className="alert alert-success">{message}</div>}

      <h3 style={{ marginBottom: '0.75rem' }}>Doctor Availability Controls</h3>
      {doctors.map((doc) => (
        <div
          key={doc._id}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.65rem 0',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <span>
            <strong>{doc.name}</strong> ({doc.specialization}) —{' '}
            {doc.isAvailable ? 'Available' : 'Unavailable'}
          </span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => toggleAvailability(doc._id)}
          >
            Toggle Availability
          </button>
        </div>
      ))}
    </div>
  );
}
