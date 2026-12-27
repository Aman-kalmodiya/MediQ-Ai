import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import './Doctors.css';

const pad = (n) => String(n).padStart(2, '0');
const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export default function Doctors() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [picked, setPicked] = useState(null);
  const [booking, setBooking] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!state?.department) return;
    api
      .get('/doctors', { params: { department: state.department } })
      .then(({ data }) => setDoctors(data))
      .catch(() => setError('Could not load doctors.'))
      .finally(() => setLoading(false));
  }, [state, reload]);

  const cities = useMemo(
    () => [...new Set(doctors.map((d) => d.hospitalId?.city).filter(Boolean))].sort(),
    [doctors]
  );

  const dates = useMemo(() => {
    const set = new Set();
    doctors.forEach((d) =>
      d.slots.forEach((s) => {
        if (s.date >= todayString()) set.add(s.date);
      })
    );
    return [...set].sort();
  }, [doctors]);

  if (!state?.department) {
    return (
      <main className="doc">
        <p>Please check your symptoms first.</p>
        <Link to="/triage">Check symptoms</Link>
      </main>
    );
  }

  const activeDate = date || dates[0] || '';
  const shown = doctors.filter((d) => !city || d.hospitalId?.city === city);

  const confirm = async () => {
    setError('');
    const base = {
      doctorId: picked.doctor._id,
      slotId: picked.slot._id,
      symptoms: state.symptoms,
    };

    if (!user && !state.guest) {
      setError('Please login, or check your symptoms as a guest first.');
      return;
    }

    setBooking(true);
    try {
      const { data } = user
        ? await api.post('/appointments', base)
        : await api.post('/appointments/guest', { ...base, ...state.guest });
      navigate('/booking-success', { state: data });
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
      setPicked(null);
      setReload((r) => r + 1);
    } finally {
      setBooking(false);
    }
  };

  return (
    <main className="doc">
      <Link to="/triage" className="doc-back">
        ← Back
      </Link>
      <h1>{state.department} doctors</h1>

      {loading && <p>Loading...</p>}
      {error && <p className="doc-error">{error}</p>}

      {!loading && (
        <div className="doc-filters">
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select value={activeDate} onChange={(e) => setDate(e.target.value)}>
            {dates.length === 0 && <option value="">No dates</option>}
            {dates.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      )}

      {!loading && shown.length === 0 && <p>No doctors found for this department.</p>}

      {shown.map((doctor) => {
        const slots = doctor.slots.filter((s) => s.date === activeDate);
        return (
          <div key={doctor._id} className="doc-card">
            <strong>{doctor.name}</strong>
            <p className="doc-meta">
              {doctor.hospitalId?.name}, {doctor.hospitalId?.city} | {doctor.experienceYears} years
            </p>

            {slots.length === 0 ? (
              <p className="doc-meta">No free slots on this date.</p>
            ) : (
              <div className="doc-slots">
                {slots.map((slot) => {
                  const isPicked = picked?.slot._id === slot._id;
                  return (
                    <button
                      key={slot._id}
                      type="button"
                      className={isPicked ? 'doc-slot doc-slot-active' : 'doc-slot'}
                      onClick={() => setPicked({ doctor, slot })}
                    >
                      {slot.startTime}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {picked && (
        <div className="doc-confirm">
          <p>
            {picked.doctor.name} | {picked.slot.date} at {picked.slot.startTime}
          </p>
          <button type="button" className="doc-confirm-btn" onClick={confirm} disabled={booking}>
            {booking ? 'Booking...' : 'Confirm booking'}
          </button>
        </div>
      )}
    </main>
  );
}