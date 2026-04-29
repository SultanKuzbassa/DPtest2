import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar, Nav, Container } from 'react-bootstrap';

const Layout = ({ children }) => {
    return (
        <>
            <Navbar bg="dark" variant="dark" expand="lg">
                <Container>
                    <Navbar.Brand as={Link} to="/dashboard">
                        WebTracker
                    </Navbar.Brand>

                    <Nav className="ms-auto">
                        <Nav.Link as={Link} to="/dashboard">
                            Главная
                        </Nav.Link>

                        <Nav.Link as={Link} to="/goals">
                            Мои цели
                        </Nav.Link>

                        <Nav.Link as={Link} to="/statistics">
                            Статистика
                        </Nav.Link>

                        <Nav.Link as={Link} to="/profile">
                            Профиль
                        </Nav.Link>
                    </Nav>
                </Container>
            </Navbar>

            <Container className="mt-4">
                {children}
            </Container>
        </>
    );
};

export default Layout;