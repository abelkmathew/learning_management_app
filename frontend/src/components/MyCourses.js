import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import API from '../services/api';

const MyCourses = () => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchEnrolledCourses();
  }, []);


  
  const fetchEnrolledCourses = async () => {
    try {
      const response = await API.get('/courses/enrolled');
      setEnrolledCourses(response.data || []);
      if ((response.data || []).length === 0) {
        setMessage('No enrolled courses yet.');
      }
    } catch (error) {
      setMessage('Error fetching enrolled courses');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-4">Loading your courses...</div>;

  return (
    <Container>
      <Row>
        <Col>
          <h2>My Enrolled Courses</h2>
          {message && <Alert variant="info">{message}</Alert>}
          {enrolledCourses.length === 0 ? (
            <Alert variant="secondary">
              You haven't enrolled in any courses yet.
              <Link to="/courses" className="ms-2">Browse courses</Link>
            </Alert>
          ) : (
            <Row>
              {enrolledCourses.map(c => {
                const id = c.id || c.courseId;
                const title = c.title || 'Untitled Course';
                const desc = (c.description || '').slice(0, 110);
                // DTO provides instructorName; fallback to nested instructor if entity leaked
                const instructorName = c.instructorName ||
                  (c.instructor ? `${c.instructor.firstName || ''} ${c.instructor.lastName || ''}`.trim() : 'Instructor');
                const thumb = c.thumbnail;
                return (
                  <Col md={4} key={id} className="mb-4">
                    <Card className="h-100">
                      {thumb && (
                        <Card.Img
                          variant="top"
                          src={thumb}
                          alt={title}
                          style={{ height: '190px', objectFit: 'cover' }}
                        />
                      )}
                      <Card.Body className="d-flex flex-column">
                        <Card.Title className="mb-2">{title}</Card.Title>
                        <Card.Text className="text-muted flex-grow-0">
                          {desc}{desc.length === 110 && '...'}
                        </Card.Text>
                        <small className="text-muted mb-3">
                          Instructor: {instructorName}
                        </small>
                        {id ? (
                          <Button
                            as={Link}
                            to={`/courses/${encodeURIComponent(id)}`}
                            variant="primary"
                            className="mt-auto w-100"
                          >
                            Continue Learning
                          </Button>
                        ) : (
                          <Alert variant="warning" className="mt-auto mb-0">Invalid course id</Alert>
                        )}
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default MyCourses;
