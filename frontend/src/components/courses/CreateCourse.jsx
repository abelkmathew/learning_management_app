import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Normalize any payload to a displayable string
const toMessage = (payload, fallback = 'Unable to create course') => {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  if (payload.message) return payload.message;
  if (Array.isArray(payload)) return payload.map(p => toMessage(p)).join(', ');
  if (typeof payload === 'object') {
    const vals = Object.values(payload).filter(Boolean);
    return vals.map(v => (typeof v === 'string' ? v : JSON.stringify(v))).join(', ') || fallback;
  }
  return String(payload);
};

// Add robust field error extractor (new)
const extractFieldErrors = (data) => {
  if (!data) return {};
  // If shape: { errors: [ { field: 'description', message: 'Required' }, ... ] }
  if (Array.isArray(data.errors)) {
    return data.errors.reduce((m, e) => {
      if (e && e.field && e.message && typeof e.message === 'string') m[e.field] = e.message;
      return m;
    }, {});
  }
  // If backend sends array directly
  if (Array.isArray(data)) {
    return data.reduce((m, e) => {
      if (e && e.field && e.message && typeof e.message === 'string') m[e.field] = e.message;
      return m;
    }, {});
  }
  // If object: { title: 'msg', description: { message: 'msg' } }
  if (typeof data === 'object') {
    return Object.entries(data).reduce((m, [k, v]) => {
      if (v == null) return m;
      if (typeof v === 'string') m[k] = v;
      else if (typeof v === 'object' && typeof v.message === 'string') m[k] = v.message;
      return m;
    }, {});
  }
  return {};
};

export default function CreateCourse() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');              // ensure string
  const [description, setDescription] = useState('');  // ensure string
  const [error, setError] = useState('');              // general error string
  const [fieldErrors, setFieldErrors] = useState({});  // { title: '...', description: '...' }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      const payload = { title, description };
      await axios.post('/api/courses', payload);
      navigate('/courses');
    } catch (err) {
      const data = err?.response?.data;
      // Replace previous field error handling
      const fe = extractFieldErrors(data);
      if (Object.keys(fe).length) setFieldErrors(fe);
      setError(toMessage(data, err?.message));
    }
  };

  return (
    <div className="course-form-shell">
      <h3>Create Course</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={onSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            name="title"
            className={`form-control ${fieldErrors.title ? 'is-invalid' : ''}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            required
          />
          {fieldErrors.title && <div className="invalid-feedback d-block">{fieldErrors.title}</div>}
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            name="description"
            className={`form-control ${fieldErrors.description ? 'is-invalid' : ''}`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
          {fieldErrors.description && <div className="invalid-feedback d-block">{fieldErrors.description}</div>}
        </div>

        <button type="submit" className="submit-btn w-100">
          Create
        </button>
      </form>
    </div>
  );
}