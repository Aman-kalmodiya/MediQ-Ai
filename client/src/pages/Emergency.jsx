import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import './Emergency.css';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function Emergency() {
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const toggleVoice = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser. Please type.');
      return;
    }
    setError('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setError('Could not hear you. Please try again or type.');
    };
    recognition.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      setSymptoms((prev) => (prev ? `${prev} ${spoken}` : spoken));
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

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

  const triage = result?.triage;
  const action = result?.action;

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
          <button type="button" className="emg-voice" onClick={toggleVoice}>
            {listening ? 'Stop' : 'Speak'}
          </button>
          <button type="submit" className="emg-submit" disabled={loading}>
            {loading ? 'Checking...' : 'Check urgency'}
          </button>
        </div>
      </form>

      {error && <p className="emg-error">{error}</p>}

      {result && (
        <section className={`emg-result emg-${triage.urgency}`}>
          <h2 className="emg-result-title">{action.message}</h2>
          <p>{triage.reason}</p>
          <p className="emg-meta">
            Suggested department: <strong>{triage.department}</strong> | Urgency:{' '}
            <strong>{triage.urgency}</strong>
          </p>
          {action.callNumber && (
            <a href={`tel:${action.callNumber}`} className="emg-call">
              Call {action.callNumber}
            </a>
          )}
        </section>
      )}

      <p className="emg-disclaimer">This is not medical advice. In an emergency call 108.</p>
    </main>
  );
}