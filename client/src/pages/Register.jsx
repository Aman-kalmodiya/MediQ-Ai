import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
      return setError('Enter a valid 10-digit mobile number or leave it empty.');
    }

    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.phone) delete payload.phone;
      await register(payload);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth">
      <Link to="/" className="auth-back">
        ← Back
      </Link>
      <h1>Create account</h1>

      <form onSubmit={handleSubmit} className="auth-form">
        <label htmlFor="name">Name</label>
        <input id="name" value={form.name} onChange={update('name')} maxLength={80} required />

        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={form.email} onChange={update('email')} required />

        <label htmlFor="phone">Mobile number (optional)</label>
        <input
          id="phone"
          inputMode="numeric"
          maxLength={10}
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
        />

        <label htmlFor="password">Password (min 8 characters)</label>
        <input
          id="password"
          type="password"
          value={form.password}
          onChange={update('password')}
          required
        />

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? 'Creating...' : 'Register'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </main>
  );
}