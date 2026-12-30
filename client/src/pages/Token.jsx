import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api.js';
import { createSocket } from '../services/socket.js';
import './Token.css';

function statusText(p) {
  if (p.status === 'in_consultation') return 'Your consultation is going on now.';
  if (p.status === 'completed') return 'Your consultation is complete.';
  if (p.status === 'cancelled') return 'This appointment was cancelled.';
  if (p.ahead === 0) return 'You are next.';
  return `${p.ahead} patient(s) ahead of you, about ${p.estimatedMinutes} minutes.`;
}

export default function Token() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);

  useEffect(() => {
    let active = true;

    const load = () =>
      api
        .get(`/appointments/${id}/position`)
        .then((res) => active && setData((prev) => ({ ...prev, ...res.data })))
        .catch(() => active && setError('Appointment not found.'));

    load();

    const socket = createSocket();
    socket.on('connect', () => {
      setLive(true);
      socket.emit('appointment:watch', id);
      load();
    });
    socket.on('disconnect', () => setLive(false));
    socket.on('token:position', (p) => {
      if (p.appointmentId === id) setData((prev) => ({ ...prev, ...p }));
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [id]);

  if (error) {
    return (
      <main className="tok">
        <p>{error}</p>
        <Link to="/">Go home</Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="tok">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="tok">
      <h1>Your queue status</h1>

      <p className={live ? 'tok-live' : 'tok-live tok-offline'}>
        {live ? 'Live' : 'Reconnecting...'}
      </p>

      <div className="tok-card">
        <span>Token number</span>
        <strong>{data.tokenNumber}</strong>
      </div>

      <p className="tok-status">{statusText(data)}</p>

      <p className="tok-meta">
        {data.doctorName} ({data.department})
        <br />
        {data.slot?.date} at {data.slot?.startTime}
      </p>

      <p className="tok-note">
        Waiting time is only an estimate. It can change if a more urgent patient arrives.
      </p>

      <Link to="/" className="tok-home">
        Back to home
      </Link>
    </main>
  );
}