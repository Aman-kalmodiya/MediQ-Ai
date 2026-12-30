import { Link, useLocation } from 'react-router-dom';
import './BookingSuccess.css';

export default function BookingSuccess() {
  const { state } = useLocation();

  if (!state?.appointment) {
    return (
      <main className="bs">
        <p>No booking found.</p>
        <Link to="/">Go home</Link>
      </main>
    );
  }

  const { appointment, doctorName, department } = state;

  return (
    <main className="bs">
      <h1>Booking confirmed</h1>

      <div className="bs-token">
        <span>Your token number</span>
        <strong>{appointment.tokenNumber}</strong>
      </div>

      <p>
        <strong>{doctorName}</strong> ({department})
      </p>
      <p>
        {appointment.slot.date} at {appointment.slot.startTime}
      </p>
      <p className="bs-meta">Urgency noted by AI: {appointment.aiUrgency}</p>

      <Link to={`/token/${appointment._id}`} className="bs-home">
        Track live queue
      </Link>
      <br />
      <Link to="/" className="bs-home">
        Back to home
      </Link>

      <p className="bs-disclaimer">This is not medical advice. In an emergency call 108.</p>
    </main>
  );
}