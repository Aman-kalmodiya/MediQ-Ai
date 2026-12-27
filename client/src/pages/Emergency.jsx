import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import VoiceButton from '../components/VoiceButton.jsx';
import TriageResult from '../components/TriageResult.jsx';
import NearbyHospitals from '../components/NearbyHospitals.jsx';
import './Emergency.css';

export default function Emergency() {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (symptoms.trim().length < 3) {
      setError('Please write what happened.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/triage/emergency', { symptoms });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. If this is an emergency, call 108.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="emg">
      <Link to="/" className="emg-back">
        ← Back
      </Link>

      <h1 className="emg-title">Emergency / Turant Madad</h1>

      <a href="tel:108" className="emg-call">
        Call 108 now
      </a>

      <form onSubmit={handleSubmit} className="emg-form">
        <label htmlFor="symptoms" className="emg-label">
          What happened? / Kya hua?
        </label>
        <textarea
          id="symptoms"
          className="emg-input"
          rows={4}
          maxLength={1000}
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="Example: chest pain and sweating / seene me dard ho raha hai"
        />

        <div className="emg-row">
          <VoiceButton
            className="emg-voice"
            onError={setError}
            onText={(text) => {
              setError('');
              setSymptoms((prev) => (prev ? `${prev} ${text}` : text));
            }}
          />
          <button type="submit" className="emg-submit" disabled={loading}>
            {loading ? 'Checking...' : 'Check urgency'}
          </button>
        </div>
      </form>

      {error && <p className="emg-error">{error}</p>}
      {result && (
        <TriageResult result={result}>
          {result.action.type !== 'normal' && <NearbyHospitals />}
        </TriageResult>
      )}

      <p className="emg-disclaimer">This is not medical advice. In an emergency call 108.</p>
    </main>
  );
}