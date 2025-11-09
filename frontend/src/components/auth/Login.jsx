import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Link } from 'react-router-dom';

// Helper to normalize any error payload into a human-readable string
const toMessage = (payload, fallback = 'Something went wrong') => {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  if (typeof payload.message === 'string') return payload.message;
  if (Array.isArray(payload)) return payload.map(toMessage).join(', ');
  if (typeof payload === 'object') {
    // e.g., { password: "Password required", email: "Invalid email" }
    const vals = Object.values(payload).filter(Boolean);
    return vals.map(v => (typeof v === 'string' ? v : JSON.stringify(v))).join(', ') || fallback;
  }
  return String(payload);
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); // ensure this is a string
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      // handle success (e.g., save token, redirect)
      navigate('/');
    } catch (err) {
      const data = err?.response?.data;
      setError(toMessage(data, err?.message));
    }
  };

  return (
    <div className="auth-shell">
      <h2 className="auth-title">Login</h2>
      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="auth-primary-btn w-100">
          Login
        </button>
      </form>
      <div className="auth-link-alt">
        Need an account? <Link to="/signup">Sign up</Link>
      </div>
    </div>
  );
}