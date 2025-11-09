import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge, Form } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import API from '../services/api';

const CourseDetail = () => {
  const params = useParams();
  const id = params.id || params.courseId; // support both /courses/:id and /courses/:courseId
  const { currentUser, isAuthenticated } = useAuth();
  const [course, setCourse] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    setLoading(true);
    setCourse(null);
    setMessage('');
    if (!id) {
      setMessage('Invalid course id');
      setLoading(false);
      return;
    }
    fetchCourseDetails();
    fetchReviews();
    if (isAuthenticated && currentUser.role === 'STUDENT') {
      checkEnrollment();
      checkReview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAuthenticated]); // re-run when id or auth changes

  const fetchCourseDetails = async () => {
    try {
      const response = await API.get(`/courses/${id}`);
      setCourse(response.data);
    } catch (error) {
      setMessage(error?.response?.data || 'Course not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await API.get(`/courses/${id}/reviews`);
      setReviews(response.data);
    } catch {
      /* ignore */
    }
  };

  const checkEnrollment = async () => {
    try {
      const response = await API.get(`/courses/${id}/check-enrollment`);
      setIsEnrolled(response.data);
    } catch {
      /* ignore */
    }
  };

  const checkReview = async () => {
    try {
      const response = await API.get(`/courses/${id}/reviews/check`);
      setHasReviewed(response.data);
    } catch {
      /* ignore */
    }
  };

  const handleEnroll = async () => {
    try {
      await API.post(`/courses/${id}/enroll`);
      setIsEnrolled(true);
      setMessage('Successfully enrolled in the course!');
    } catch (error) {
      setMessage(error?.response?.data || 'Enrollment failed');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/courses/${id}/reviews`, reviewForm);
      setHasReviewed(true);
      setMessage('Review submitted successfully!');
      fetchReviews();
      setReviewForm({ rating: 5, comment: '' });
    } catch (error) {
      setMessage(error?.response?.data || 'Failed to submit review');
    }
  };

  if (loading) {
    return <div className="text-center">Loading course details...</div>;
  }

  if (!course) {
    return <div className="text-center">{message || 'Course not found'}</div>;
  }

  const avg = typeof course.averageRating === 'number' ? course.averageRating : 0;
  const reviewsCount = typeof course.reviewCount === 'number' ? course.reviewCount : 0;

  return (
    <Container>
      {message && <Alert variant="info">{message}</Alert>}
      <Row>
        <Col md={8}>
          <Card>
            {course.thumbnail && (
              <Card.Img variant="top" src={course.thumbnail} style={{ height: '300px', objectFit: 'cover' }} />
            )}
            <Card.Body>
              <Card.Title>{course.title}</Card.Title>
              <Card.Text>{course.description}</Card.Text>
              <Card.Text>
                <strong>Price: ${course.price}</strong>
              </Card.Text>
              <Card.Text>
                <small className="text-muted">Instructor: {course.instructorName}</small>
              </Card.Text>
              <Card.Text>
                <Badge bg="info">
                  Rating: {avg.toFixed(1)}/5 ({reviewsCount} reviews)
                </Badge>
              </Card.Text>
            </Card.Body>
          </Card>

          {/* Reviews Section */}
          <Card className="mt-4">
            <Card.Header>
              <h5>Reviews</h5>
            </Card.Header>
            <Card.Body>
              {reviews.map(review => (
                <div key={review.id} className="mb-3 border-bottom pb-3">
                  <div className="d-flex justify-content-between">
                    <strong>{review.studentName}</strong>
                    <Badge bg="warning">{review.rating}/5 stars</Badge>
                  </div>
                  <p className="mt-2">{review.comment}</p>
                  <small className="text-muted">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </small>
                </div>
              ))}
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          {/* Enrollment Card */}
          {isAuthenticated && currentUser.role === 'STUDENT' && (
            <Card className="mb-4">
              <Card.Body>
                {isEnrolled ? (
                  <Alert variant="success">You are enrolled in this course!</Alert>
                ) : (
                  <Button variant="primary" onClick={handleEnroll} className="w-100">
                    Enroll Now
                  </Button>
                )}
              </Card.Body>
            </Card>
          )}

          {/* Review Form */}
          {isAuthenticated && currentUser.role === 'STUDENT' && isEnrolled && !hasReviewed && (
            <Card>
              <Card.Header>
                <h6>Write a Review</h6>
              </Card.Header>
              <Card.Body>
                <Form onSubmit={handleReviewSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Rating</Form.Label>
                    <Form.Select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({...reviewForm, rating: parseInt(e.target.value)})}
                    >
                      <option value={1}>1 Star</option>
                      <option value={2}>2 Stars</option>
                      <option value={3}>3 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={5}>5 Stars</option>
                    </Form.Select>
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Comment</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                      required
                    />
                  </Form.Group>
                  <Button type="submit" variant="primary" className="w-100">
                    Submit Review
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default CourseDetail;
