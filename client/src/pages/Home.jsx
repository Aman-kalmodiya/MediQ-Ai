import { Link } from 'react-router-dom';
import './Home.css';

export default function Home() {
  return (
    <main className="home">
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