import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Home.css';

export default function Home() {
  const { user, loading, logout } = useAuth();

  return (
    <main className="home">
      <div className="home-auth">
        {loading ? null : user ? (
          <>
            <span>Hi, {user.name} ({user.role})</span>
                      {user.role === 'doctor' && <Link to="/doctor">Dashboard</Link>}
            <button type="button" className="home-logout" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>

      <h1 className="home-title">MediQueue AI</h1>
      <p className="home-subtitle">Smart triage and live hospital queue</p>

      <Link to="/emergency" className="emergency-button">
        Emergency / Turant Madad
      </Link>

      <Link to="/triage" className="triage-button">
        Check symptoms / Symptoms check karein
      </Link>

      <p className="home-disclaimer">
        This is not medical advice. In an emergency call 108.
      </p>
    </main>
  );
}