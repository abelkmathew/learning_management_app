```javascript
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';

const toMessage = (payload, fallback = 'Something went wrong') => {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  if (typeof payload.message === 'string') return payload.message;
  if (Array.isArray(payload)) return payload.map(toMessage).join(', ');
  if (typeof payload === 'object') {
    const vals = Object.values(payload).filter(Boolean);
    return vals.map(v => (typeof v === 'string' ? v : JSON.stringify(v))).join(', ') || fallback;
  }
  return String(payload);
};

export default function Signup() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'STUDENT',
  });
  const [error, setError] = useState(''); // ensure string, not object
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await authService.signup(formData);
      setSuccess('Registration successful! You can now log in.');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      const data = err?.response?.data;
      setError(toMessage(data, err?.message));
    }
  };

  return (
    <div className="auth-shell">
      <h2 className="auth-title">Create Account</h2>
      <form onSubmit={onSubmit}>
        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        <div className="mb-3">
          <label className="form-label">First Name</label>
          <input
            type="text"
            className="form-control"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Last Name</label>
          <input
            type="text"
            className="form-control"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Role</label>
          <select
            className="form-select"
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="STUDENT">Student</option>
            <option value="INSTRUCTOR">Instructor</option>
          </select>
        </div>
        <button type="submit" className="auth-primary-btn w-100">
          Sign Up
        </button>
      </form>
      <div className="auth-link-alt">
        Already have an account? <Link to="/login">Log in</Link>
      </div>
    </div>
  );
}