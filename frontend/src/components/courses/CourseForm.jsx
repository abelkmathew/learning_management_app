import React, { useState, useEffect } from 'react';

const toMessage = (p, fb = 'Unable to save course') => {
  if (!p) return fb;
  if (typeof p === 'string') return p;
  if (p.message) return p.message;
  if (Array.isArray(p)) return p.map(x => toMessage(x)).join(', ');
  if (typeof p === 'object') {
    const vals = Object.values(p).filter(Boolean);
    return vals.map(v => (typeof v === 'string' ? v : JSON.stringify(v))).join(', ') || fb;
  }
  return String(p);
};

export default function CourseForm({ initialCourse, onSave }) {
  const [title, setTitle] = useState(initialCourse?.title || '');
  const [description, setDescription] = useState(initialCourse?.description || '');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (initialCourse) {
      setTitle(initialCourse.title || '');
      setDescription(initialCourse.description || '');
    }
  }, [initialCourse]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      const payload = { title, description };
      await onSave(payload);
    } catch (err) {
      const data = err?.response?.data;
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        const fe = data.errors || data;
        const clean = Object.fromEntries(
          Object.entries(fe).filter(([_, v]) => ['string','number','boolean'].includes(typeof v))
        );
        setFieldErrors(clean);
      }
      setError(toMessage(data, err?.message));
    }
  };

  return (
    <div className="course-form-shell">
      <h3>{initialCourse ? 'Edit Course' : 'New Course'}</h3>
      <form onSubmit={handleSubmit} noValidate>
        {/* Title */}
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            className={`form-control ${fieldErrors.title ? 'is-invalid' : ''}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          {fieldErrors.title && <div className="invalid-feedback d-block">{fieldErrors.title}</div>}
        </div>

        {/* Description */}
        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className={`form-control ${fieldErrors.description ? 'is-invalid' : ''}`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
          {fieldErrors.description && <div className="invalid-feedback d-block">{fieldErrors.description}</div>}
        </div>

        {/* ...other fields... */}

        {error && <div className="alert alert-danger mt-2">{error}</div>}
        <button type="submit" className="submit-btn w-100">
          {initialCourse ? 'Save Changes' : 'Create Course'}
        </button>
      </form>
    </div>
  );
}