import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Alert } from 'react-bootstrap';
import API from '../services/api';

// Normalize any payload to a displayable string
const toMessage = (payload, fallback = 'Operation failed') => {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  if (typeof payload.message === 'string') return payload.message;
  if (Array.isArray(payload)) return payload.map(p => toMessage(p)).join(', ');
  if (typeof payload === 'object') {
    const vals = Object.values(payload).filter(Boolean);
    return vals.map(v => (typeof v === 'string' ? v : JSON.stringify(v))).join(', ') || fallback;
  }
  return String(payload);
};

const InstructorDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [message, setMessage] = useState('');
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: '',
    thumbnail: ''
  });

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const response = await API.get('/courses/my-courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleShowModal = (course = null) => {
    if (course) {
      setEditingCourse(course);
      setCourseForm({
        title: course.title,
        description: course.description,
        price: course.price,
        thumbnail: course.thumbnail || ''
      });
    } else {
      setEditingCourse(null);
      setCourseForm({
        title: '',
        description: '',
        price: '',
        thumbnail: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCourse(null);
    setMessage('');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await API.put(`/courses/${editingCourse.id}`, courseForm);
        setMessage('Course updated successfully!');
      } else {
        await API.post('/courses', courseForm);
        setMessage('Course created successfully!');
      }
      fetchMyCourses();
      handleCloseModal();
    } catch (error) {
      setMessage(toMessage(error.response?.data, 'Operation failed'));
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await API.delete(`/courses/${courseId}`);
        setMessage('Course deleted successfully!');
        fetchMyCourses();
      } catch (error) {
        setMessage(toMessage(error.response?.data, 'Delete failed'));
      }
    }
  };

  return (
    <Container className="dashboard-shell">
      <div className="dashboard-header">
        <h2>Instructor Dashboard</h2>
        <Button variant="primary" onClick={() => handleShowModal()} className="auth-primary-btn">
          Create Course
        </Button>
      </div>
      <Row>
        <Col>
          {message && <Alert variant="info">{message}</Alert>}

          <Card>
            <Card.Header>
              <h5>My Courses</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Price</th>
                    <th>Enrollments</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map(course => (
                    <tr key={course.id}>
                      <td>{course.title}</td>
                      <td>${course.price}</td>
                      <td>{course.enrollmentCount}</td>
                      <td>{course.averageRating.toFixed(1)}/5</td>
                      <td>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          onClick={() => handleShowModal(course)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteCourse(course.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Course Form Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingCourse ? 'Edit Course' : 'Create New Course'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleFormSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={courseForm.title}
                onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={courseForm.description}
                onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Price</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                value={courseForm.price}
                onChange={(e) => setCourseForm({...courseForm, price: e.target.value})}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Thumbnail URL (optional)</Form.Label>
              <Form.Control
                type="url"
                value={courseForm.thumbnail}
                onChange={(e) => setCourseForm({...courseForm, thumbnail: e.target.value})}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingCourse ? 'Update Course' : 'Create Course'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default InstructorDashboard;
