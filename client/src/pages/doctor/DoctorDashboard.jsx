import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';
import { createSocket } from '../../services/socket.js';
import { useAuth } from '../../context/AuthContext.jsx';
import './DoctorDashboard.css';

const STATUS_LABEL = {
  booked: 'Waiting',
  in_queue: 'Waiting',
  in_consultation: 'In consultation',
};

export default function DoctorDashboard() {
  const { logout } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState('');
  const [queue, setQueue] = useState([]);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);
  const [busyId, setBusyId] = useState('');
  const dateRef = useRef('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/queue/my');
      dateRef.current = data.date;
      setDoctor(data.doctor);
      setDate(data.date);
      setQueue(data.queue);
    } catch {
      setError('Could not load the queue.');
    }
  }, []);

  useEffect(() => {
    load();

    const socket = createSocket();
    socket.on('connect', () => {
      setLive(true);
      socket.emit('doctor:join');
      load();
    });
    socket.on('disconnect', () => setLive(false));
    socket.on('queue:update', (payload) => {
      if (payload.date === dateRef.current) setQueue(payload.queue);
    });

    return () => socket.disconnect();
  }, [load]);

  const changeStatus = async (id, status) => {
    setError('');
    setBusyId(id);
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update. Please try again.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <main className="dd">
      <div className="dd-top">
        <Link to="/">← Home</Link>
        <button type="button" className="dd-logout" onClick={logout}>
          Logout
        </button>
      </div>

      <h1>{doctor ? doctor.name : 'Doctor dashboard'}</h1>
      <p className="dd-meta">
        {doctor?.department} | Queue for {date}
      </p>
      <p className={live ? 'dd-live' : 'dd-live dd-offline'}>{live ? 'Live' : 'Reconnecting...'}</p>

      {error && <p className="dd-error">{error}</p>}
      {queue.length === 0 && !error && <p>No patients in the queue right now.</p>}

      {queue.map((p) => (
        <div key={p.id} className={`dd-card dd-border-${p.urgency}`}>
          <div className="dd-row">
            <strong>
              Token {p.tokenNumber}: {p.patientName}
            </strong>
            <span className={`dd-tag dd-tag-${p.urgency}`}>{p.urgency}</span>
          </div>

          <p className="dd-meta">
            {p.slot?.startTime} | {STATUS_LABEL[p.status] || p.status}
          </p>
          <p className="dd-symptoms">Symptoms: {p.symptoms}</p>
          {p.aiReason && <p className="dd-ai">AI note: {p.aiReason}</p>}

          <div className="dd-actions">
            {p.status !== 'in_consultation' && (
              <>
                <button
                  type="button"
                  className="dd-btn dd-start"
                  disabled={busyId === p.id}
                  onClick={() => changeStatus(p.id, 'in_consultation')}
                >
                  Start
                </button>
                <button
                  type="button"
                  className="dd-btn dd-cancel"
                  disabled={busyId === p.id}
                  onClick={() => changeStatus(p.id, 'cancelled')}
                >
                  Cancel
                </button>
              </>
            )}
            {p.status === 'in_consultation' && (
              <button
                type="button"
                className="dd-btn dd-done"
                disabled={busyId === p.id}
                onClick={() => changeStatus(p.id, 'completed')}
              >
                Complete
              </button>
            )}
          </div>
        </div>
      ))}

      <p className="dd-disclaimer">AI notes are suggestions only. Use your own clinical judgement.</p>
    </main>
  );
}