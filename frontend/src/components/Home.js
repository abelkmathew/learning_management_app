import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import API from '../services/api';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';

const categories = [
  'Development','Design','Data Science','Cloud','Business','Marketing','Security','AI / ML'
];

const testimonialsStatic = [
  {
    id: 1,
    quote: 'The React + Spring courses here helped me land my first internship.',
    name: 'Ananya',
    role: 'Student'
  },
  {
    id: 2,
    quote: 'As an instructor, publishing and managing content is effortless.',
    name: 'Rahul',
    role: 'Instructor'
  },
  {
    id: 3,
    quote: 'Robust admin insights and clean API design impressed our team.',
    name: 'Priya',
    role: 'Platform Admin'
  }
];

const Home = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await API.get('/courses');
        if (mounted) setCourses(res.data || []);
      } catch (e) {
        if (mounted) setErr('Failed to load courses');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const trending = courses.slice(0, 6);
  const newest = [...courses]
    .sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 6);

  return (
    <Container className="home-landing">
      {/* NEW STABLE HERO */}
      <section className="hero-final mb-5">
        <div className="hero-final-overlay" />
        <div className="hero-final-inner">
          <h1 className="hero-final-title">
            Upgrade Your <span>Skills</span> Faster
          </h1>
          <p className="hero-final-sub">
            Learn React, Spring Boot, Cloud, Data & more through practical, instructor‑led courses.
          </p>
          <div className="hero-final-actions">
            <Link to="/courses" className="btn hero-final-btn-primary">Browse Courses</Link>
            {!isAuthenticated && (
              <Link to="/signup" className="btn hero-final-btn-outline ms-2">
                Create Free Account
              </Link>
            )}
            {isAuthenticated && currentUser.role === 'STUDENT' && (
              <Link to="/my-courses" className="btn hero-final-btn-outline ms-2">
                My Learning
              </Link>
            )}
            {isAuthenticated && currentUser.role === 'INSTRUCTOR' && (
              <Link to="/instructor/dashboard" className="btn hero-final-btn-outline ms-2">
                Instructor Dashboard
              </Link>
            )}
          </div>
          <div className="hero-final-stats">
            <div><strong>10k+</strong><span>Learners</span></div>
            <div><strong>100+</strong><span>Instructors</span></div>
            <div><strong>4.8/5</strong><span>Avg Rating</span></div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section container">
        <h2 className="section-title">Browse Categories</h2>
        <div className="categories-wrap">
          {categories.map(c => (
            <Link key={c} to={`/courses?cat=${encodeURIComponent(c)}`} className="category-chip">
              {c}
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Courses */}
      <section className="section container">
        <div className="section-header">
          <h2 className="section-title">Trending Courses</h2>
          <Link to="/courses" className="link-more">See all →</Link>
        </div>
        {loading && <div className="skeleton-row">
          {Array.from({length:6}).map((_,i)=><div key={i} className="course-card skeleton"><div className="thumb" /><div className="line w-70" /><div className="line w-40" /></div>)}
        </div>}
        {err && <div className="alert-soft error">{err}</div>}
        {!loading && !err && (
          <div className="course-grid">
            {trending.map(course => (
              <div className="course-card" key={course.id}>
                <div className="thumb">
                  {course.thumbnail
                    ? <img src={course.thumbnail} alt={course.title} loading="lazy" />
                    : <div className="thumb-fallback">📘</div>}
                  <div className="badge-pill">{(course.averageRating ?? 0).toFixed(1)}</div>
                </div>
                <div className="course-body">
                  <h3 className="course-title" title={course.title}>{course.title}</h3>
                  <p className="course-desc">
                    {(course.description || '').slice(0, 90)}{(course.description||'').length>90 && '…'}
                  </p>
                  <div className="course-meta">
                    <span className="price">${course.price ?? 0}</span>
                    <span className="reviews">
                      ★ {(course.averageRating ?? 0).toFixed(1)} ({course.reviewCount ?? 0})
                    </span>
                  </div>
                  <Link to={`/courses/${course.id}`} className="btn btn-sm btn-outline-primary w-100 mt-2">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
            {trending.length === 0 && <div className="empty-note">No courses available yet.</div>}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      <section className="section container alt-bg">
        <h2 className="section-title">New Arrivals</h2>
        <div className="course-scroll">
          {newest.map(c => (
            <Link to={`/courses/${c.id}`} key={c.id} className="scroll-card">
              <div className="scroll-thumb">
                {c.thumbnail ? <img src={c.thumbnail} alt={c.title} loading="lazy" /> : <div className="scroll-fallback">📗</div>}
              </div>
              <div className="scroll-info">
                <div className="scroll-title" title={c.title}>{c.title}</div>
                <div className="scroll-meta">
                  ★ {(c.averageRating ?? 0).toFixed(1)} · ${(c.price ?? 0)}
                </div>
              </div>
            </Link>
          ))}
          {newest.length === 0 && <div className="empty-note">No recent courses.</div>}
        </div>
      </section>

      {/* Testimonials */}
      <section className="section container">
        <h2 className="section-title">What Learners Say</h2>
        <div className="testimonial-grid">
          {testimonialsStatic.map(t => (
            <div className="testimonial-card" key={t.id}>
              <div className="quote-mark">“</div>
              <p className="quote">{t.quote}</p>
              <div className="person">
                <div className="avatar-circle">{t.name[0]}</div>
                <div>
                  <div className="person-name">{t.name}</div>
                  <div className="person-role">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="section final-cta container">
        <h2 className="final-title">Start Building Your Future Today</h2>
        <p className="final-sub">
          {isAuthenticated ? 'Continue exploring new domains and sharpen your edge.' :
          'Join thousands of learners upgrading their careers with in‑demand tech skills.'}
        </p>
        <div className="cta-actions">
          <Link to="/courses" className="btn btn-primary btn-lg landing-btn">Browse Courses</Link>
          {!isAuthenticated && <Link to="/signup" className="btn btn-outline-primary btn-lg ms-3 landing-btn">Create Free Account</Link>}
        </div>
      </section>
    </Container>
  );
};

export default Home;
