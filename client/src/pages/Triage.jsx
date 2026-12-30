import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import VoiceButton from '../components/VoiceButton.jsx';
import TriageResult from '../components/TriageResult.jsx';
import './Triage.css';

export default function Triage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [checked, setChecked] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!user) {
      if (name.trim().length < 2) return setError('Please enter your name.');
      if (!/^[6-9]\d{9}$/.test(phone.trim())) return setError('Enter a valid 10-digit mobile number.');
    }
    if (symptoms.trim().length < 3) return setError('Please describe your symptoms.');

    setLoading(true);
    try {
      const { data } = user
        ? await api.post('/triage', { symptoms })
        : await api.post('/triage/guest', { name, phone, symptoms });
      setResult(data);
      setChecked(symptoms);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const goBook = () => {
    navigate('/doctors', {
      state: {
        department: result.triage.department,
          symptoms: checked,
        guest: user ? null : { name: name.trim(), phone: phone.trim() },
      },
    });
  };

  return (
    <main className="tri">
      <Link to="/" className="tri-back">
        ← Back
      </Link>
      <h1>Check your symptoms</h1>

      <form onSubmit={handleSubmit} className="tri-form">
        {!user && (
          <>
            <label htmlFor="name">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />

            <label htmlFor="phone">Mobile number</label>
            <input
              id="phone"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              maxLength={10}
            />
          </>
        )}

        <label htmlFor="symptoms">What are your symptoms? / Aapko kya takleef hai?</label>
        <textarea
          id="symptoms"
          rows={4}
          maxLength={1000}
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="Example: fever and cough for 3 days / 3 din se bukhar aur khansi"
        />

        <div className="tri-row">
          <VoiceButton
            className="tri-voice"
            onError={setError}
            onText={(text) => {
              setError('');
              setSymptoms((prev) => (prev ? `${prev} ${text}` : text));
            }}
          />
          <button type="submit" className="tri-submit" disabled={loading}>
            {loading ? 'Checking...' : 'Check urgency'}
          </button>
        </div>
      </form>

      {error && <p className="tri-error">{error}</p>}

      {result && (
        <TriageResult result={result}>
          {result.action.type !== 'emergency' && (
            <button type="button" className="tri-book" onClick={goBook}>
              Book a doctor
            </button>
          )}
        </TriageResult>
      )}

      <p className="tri-disclaimer">This is not medical advice. In an emergency call 108.</p>
    </main>
  );
}