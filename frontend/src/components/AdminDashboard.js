import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Badge, Modal, Form, Alert, Tabs, Tab } from 'react-bootstrap';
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

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchDashboardStats();
    fetchUsers();
    fetchCourses();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await API.get('/admin/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await API.get('/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await API.get('/admin/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleShowUserModal = (user) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setShowUserModal(true);
  };

  const handleCloseUserModal = () => {
    setShowUserModal(false);
    setSelectedUser(null);
    setMessage('');
  };

  const handleUpdateUserRole = async () => {
    try {
      await API.put(`/admin/users/${selectedUser.id}/role`, { role: newRole });
      setMessage('User role updated successfully!');
      fetchUsers();
      fetchDashboardStats();
      handleCloseUserModal();
    } catch (error) {
      setMessage(toMessage(error.response?.data, 'Update failed'));
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await API.delete(`/admin/users/${userId}`);
        setMessage('User deleted successfully!');
        fetchUsers();
        fetchDashboardStats();
      } catch (error) {
        setMessage(toMessage(error.response?.data, 'Delete failed'));
      }
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await API.delete(`/admin/courses/${courseId}`);
        setMessage('Course deleted successfully!');
        fetchCourses();
        fetchDashboardStats();
      } catch (error) {
        setMessage(toMessage(error.response?.data, 'Delete failed'));
      }
    }
  };

  return (
    <Container className="dashboard-shell">
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
        {message && <Alert variant="info" className="mb-0">{message}</Alert>}
      </div>
      <Row className="mb-4">
        <Col md={3}><div className="stat-card"><h4>{stats.totalUsers}</h4><p>Users</p></div></Col>
        <Col md={3}><div className="stat-card"><h4>{stats.totalCourses}</h4><p>Courses</p></div></Col>
        <Col md={3}><div className="stat-card"><h4>{stats.totalEnrollments}</h4><p>Enrollments</p></div></Col>
        <Col md={3}><div className="stat-card"><h4>{stats.totalReviews}</h4><p>Reviews</p></div></Col>
      </Row>

      <Tabs defaultActiveKey="users" className="mb-3">
        <Tab eventKey="users" title="Users">
          <Card>
            <Card.Header>
              <h5>All Users</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Courses</th>
                    <th>Enrollments</th>
                    <th>Reviews</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.firstName} {user.lastName}</td>
                      <td>{user.email}</td>
                      <td>
                        <Badge 
                          bg={user.role === 'ADMIN' ? 'danger' : 
                              user.role === 'INSTRUCTOR' ? 'warning' : 'info'}
                        >
                          {user.role}
                        </Badge>
                      </td>
                      <td>{user.courseCount}</td>
                      <td>{user.enrollmentCount}</td>
                      <td>{user.reviewCount}</td>
                      <td>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          onClick={() => handleShowUserModal(user)}
                        >
                          Edit Role
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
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
        </Tab>

        <Tab eventKey="courses" title="Courses">
          <Card>
            <Card.Header>
              <h5>All Courses</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Instructor</th>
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
                      <td>{course.instructorName}</td>
                      <td>${course.price}</td>
                      <td>{course.enrollmentCount}</td>
                      <td>{course.averageRating.toFixed(1)}/5</td>
                      <td>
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
        </Tab>
      </Tabs>

      {/* User Role Update Modal */}
      <Modal show={showUserModal} onHide={handleCloseUserModal}>
        <Modal.Header closeButton>
          <Modal.Title>Update User Role</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser && (
            <Form>
              <Form.Group>
                <Form.Label>User: {selectedUser.firstName} {selectedUser.lastName}</Form.Label>
                <Form.Control type="text" value={selectedUser.email} disabled />
              </Form.Group>
              <Form.Group className="mt-3">
                <Form.Label>Role</Form.Label>
                <Form.Select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                  <option value="STUDENT">Student</option>
                  <option value="INSTRUCTOR">Instructor</option>
                  <option value="ADMIN">Admin</option>
                </Form.Select>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseUserModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateUserRole}>
            Update Role
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminDashboard;
