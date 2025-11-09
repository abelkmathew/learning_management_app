import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };


  
  return (
    <BootstrapNavbar bg="dark" variant="dark" expand="lg">
      <Container>
        <BootstrapNavbar.Brand as={Link} to="/">
          Learning Management System
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/courses">Courses</Nav.Link>
            {isAuthenticated && currentUser.role === 'STUDENT' && (
              <Nav.Link as={Link} to="/my-courses">My Courses</Nav.Link>
            )}
            {isAuthenticated && currentUser.role === 'INSTRUCTOR' && (
              <Nav.Link as={Link} to="/instructor/dashboard">Dashboard</Nav.Link>
            )}
            {isAuthenticated && currentUser.role === 'ADMIN' && (
              <Nav.Link as={Link} to="/admin/dashboard">Admin Dashboard</Nav.Link>
            )}
          </Nav>
          <Nav>
            {isAuthenticated ? (
              <NavDropdown title={`${currentUser.firstName} ${currentUser.lastName}`} id="basic-nav-dropdown">
                <NavDropdown.Item>{currentUser.email}</NavDropdown.Item>
                <NavDropdown.Item>{currentUser.role}</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>Logout</NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login">Login</Nav.Link>
                <Nav.Link as={Link} to="/signup">Sign Up</Nav.Link>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
