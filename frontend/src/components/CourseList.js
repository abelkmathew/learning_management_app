import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, InputGroup, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import API from '../services/api';

// Helpers for avatars and stars (new)
const initialsOf = (name) =>
  (name || '')
    .split(' ')
    .filter(Boolean)
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'IN';

const stars = (n = 0) => {
  const rating = Math.max(0, Math.min(5, Number.isFinite(+n) ? +n : 0));
  const full = '★'.repeat(Math.floor(rating));
  const empty = '☆'.repeat(5 - Math.floor(rating));
  return `${full}${empty}`;
};

const CourseList = () => {
  // ...existing state...
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  // Quick categories (new)
  const categories = ['Development', 'Design', 'Data Science', 'Marketing', 'Business', 'IT & Software'];

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await API.get('/courses');
      setCourses(response.data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      try {
        const response = await API.get(`/courses/search?keyword=${encodeURIComponent(searchTerm.trim())}`);
        setCourses(response.data || []);
      } catch (error) {
        console.error('Error searching courses:', error);
      }
    } else {
      fetchCourses();
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    fetchCourses();
  };

  if (loading) {
    // ...existing loading UI...
    return <div className="text-center">Loading courses...</div>;
  }

  // Featured/New sections (derived)
  const featured = courses.slice(0, 3);
  const newArrivals = courses.slice(3, 6);

  return (
    <Container className="course-page">
      {/* Inline styles for the page (new fixes) */}
      <style>{`
        /* keep hero buttons above overlays if present */
        .hero .btn, .hero-landing .btn { position: relative; z-index: 5; }
      `}</style>
      {/* Inline styles for the page (new) */}
      <style>{`
        .hero {
          background: radial-gradient(1000px 400px at 10% 10%, #6ea8fe 0%, rgba(13,110,253,0.6) 25%, rgba(102,16,242,0.7) 100%),
                      url('https://images.unsplash.com/photo-1513258496099-48168024aec0?q=80&w=1600&auto=format&fit=crop') center/cover no-repeat;
          color: #fff;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        }
        .category-pill {
          border-radius: 999px;
          background: #f1f3f5;
          padding: 8px 14px;
          font-weight: 600;
          transition: all .2s ease;
          cursor: pointer;
        }
        .category-pill:hover { background:#e9ecef; transform: translateY(-1px); }
        .course-card {
          transition: transform .2s ease, box-shadow .2s ease;
          border: 0;
          border-radius: 16px;
          overflow: hidden;
        }
        .course-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0,0,0,0.12); }
        .avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background:#e9ecef; display:flex; align-items:center; justify-content:center; font-weight:700;
        }
      `}</style>

      {/* Hero Section (new) */}
      <Row className="mt-4">
        <Col>
          <div className="hero p-5">
            <h1 className="mb-3">Level up your skills</h1>
            <p className="mb-4">Discover curated courses taught by expert instructors. Learn React, Spring, SQL, and more.</p>
            <Form onSubmit={handleSearch} className="mb-3">
              <InputGroup>
                <Form.Control
                  type="text"
                  placeholder="Search courses (e.g., React, Spring, SQL)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <Button variant="outline-light" onClick={clearSearch}>
                    Clear
                  </Button>
                )}
                <Button type="submit" variant="light">
                  Search
                </Button>
              </InputGroup>
            </Form>
            <div className="d-flex gap-2 flex-wrap">
              {categories.map((c) => (
                <span
                  key={c}
                  className="category-pill"
                  onClick={() => { setSearchTerm(c); }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </Col>
      </Row>

      {/* Stats/Features row (new) */}
      <Row className="mt-4 text-center">
        <Col md={4} className="mb-3">
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <h4 className="mb-1">10k+</h4>
              <small className="text-muted">Learners</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <h4 className="mb-1">100+</h4>
              <small className="text-muted">Expert Instructors</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="h-100 shadow-sm">
            <Card.Body>
              <h4 className="mb-1">4.8/5</h4>
              <small className="text-muted">Average Rating</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Featured Courses (new) */}
      {featured.length > 0 && (
        <>
          <Row className="mt-4">
            <Col><h3>Featured Courses</h3></Col>
          </Row>
          <Row className="mt-2">
            {featured.map((course) => {
              const title = course.title || 'Untitled Course';
              const desc = (course.description || '').substring(0, 120);
              const price = course.price ?? 0;
              const instructorName = course.instructorName || 'Instructor';
              const avg = Number.isFinite(course.averageRating) ? course.averageRating : 0;
              const reviewCount = course.reviewCount ?? 0;

              return (
                <Col md={4} key={`featured-${course.id}`} className="mb-4">
                  <Card className="course-card h-100 position-relative">
                    {course.thumbnail ? (
                      <Card.Img variant="top" src={course.thumbnail} style={{ height: 200, objectFit: 'cover' }} />
                    ) : <div style={{ height: 200, background: '#f1f3f5' }} />}

                    <Badge bg="warning" className="position-absolute" style={{ top: 12, left: 12 }}>Featured</Badge>
                    <Badge bg="dark" className="position-absolute" style={{ top: 12, right: 12 }}>{avg.toFixed(1)} / 5</Badge>

                    <Card.Body>
                      <Card.Title>{title}</Card.Title>
                      <Card.Text className="text-muted">{desc}...</Card.Text>
                      <div className="d-flex align-items-center mb-2">
                        <div className="avatar me-2" title={instructorName}>{initialsOf(instructorName)}</div>
                        <small className="text-muted">{instructorName}</small>
                      </div>
                      <div className="mb-3">
                        <span style={{ color: '#f59f00', fontSize: 18 }}>{stars(avg)}</span>
                        <small className="text-muted ms-2">({reviewCount} reviews)</small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <Badge bg="success">${price}</Badge>
                        <Button as={Link} to={`/courses/${course.id}`} variant="primary">View Details</Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </>
      )}

      {/* All Courses (upgraded cards) */}
      <Row className="mt-4">
        <Col><h3>{newArrivals.length ? 'All Courses' : 'Courses'}</h3></Col>
      </Row>
      <Row className="mt-2">
        {courses.map((course) => {
          const title = course.title || 'Untitled Course';
          const desc = (course.description || '').substring(0, 120);
          const price = Number(course.price ?? 0); // normalize price
          const instructorName = course.instructorName || 'Instructor';
          const avg = Number.isFinite(course.averageRating) ? course.averageRating : 0;
          const reviewCount = course.reviewCount ?? 0;

          return (
            <Col md={4} key={course.id} className="mb-4">
              <Card className="course-card h-100 position-relative">
                {course.thumbnail ? (
                  <Card.Img variant="top" src={course.thumbnail} style={{ height: 200, objectFit: 'cover' }} />
                ) : <div style={{ height: 200, background: '#f1f3f5' }} />}

                <Badge bg="success" className="position-absolute" style={{ top: 12, left: 12 }}>
                  ${price.toFixed(2)}
                </Badge>
                <Badge bg="dark" className="position-absolute" style={{ top: 12, right: 12 }}>
                  {avg.toFixed(1)} / 5
                </Badge>

                <Card.Body>
                  <Card.Title className="mb-2">{title}</Card.Title>
                  <Card.Text className="text-muted mb-3">{desc}...</Card.Text>
                  <div className="d-flex align-items-center mb-3">
                    <div className="avatar me-2" title={instructorName}>{initialsOf(instructorName)}</div>
                    <small className="text-muted">{instructorName}</small>
                  </div>
                  <div className="mb-3">
                    <span style={{ color: '#f59f00', fontSize: 18 }}>{stars(avg)}</span>
                    <small className="text-muted ms-2">({reviewCount} reviews)</small>
                  </div>
                  <Button as={Link} to={`/courses/${course.id}`} className="btn-course w-100">
                    View Details
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
        {courses.length === 0 && (
          <Col className="text-center py-5">
            <h5 className="mb-2">No courses found</h5>
            <p className="text-muted mb-3">Try a different search term.</p>
            <Button variant="outline-primary" onClick={clearSearch}>Reset search</Button>
          </Col>
        )}
      </Row>
    </Container>
  );
};

export default CourseList;
