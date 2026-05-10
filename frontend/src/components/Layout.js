import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Navbar, Nav, NavDropdown, Container } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiTarget, FiPieChart, FiUsers, FiSettings, FiLogOut, FiMenu, FiX } from 'react-icons/fi';

const Layout = ({ children }) => {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { path: '/dashboard', icon: FiHome, label: 'Дашборд' },
    { path: '/goals', icon: FiTarget, label: 'Мои цели' },
    { path: '/statistics', icon: FiPieChart, label: 'Статистика' },
  ];

  if (isAdmin) {
    menuItems.push({ path: '/admin', icon: FiUsers, label: 'Админ-панель' });
  }

  return (
    <div className="d-flex">
      {/* Затемнение фона для мобильного меню */}
      {mobileMenuOpen && (
        <div 
          className="sidebar-overlay d-md-none"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      
      {/* Боковая панель */}
      <div
        className={`sidebar ${sidebarOpen ? '' : 'collapsed'} ${mobileMenuOpen ? 'open' : ''}`}
        style={{
          width: sidebarOpen ? '260px' : '80px',
          transition: 'width 0.3s',
          minHeight: '100vh',
          background: 'linear-gradient(180deg, #2c3e50, #1a252f)',
        }}
      >
        <div className="p-3 d-flex justify-content-between align-items-center">
          <Link to="/dashboard" className="text-white text-decoration-none">
            <h4 className="mb-0">
              <FiTarget className="me-2" />
              {sidebarOpen && 'WebTracker'}
            </h4>
          </Link>
          {/* Кнопка закрытия для мобильных */}
          <button
            className="btn btn-link text-white d-md-none"
            onClick={() => setMobileMenuOpen(false)}
          >
            <FiX size={24} />
          </button>
        </div>

        <Nav className="flex-column mt-3">
          {menuItems.map((item) => (
            <Nav.Link
              key={item.path}
              as={Link}
              to={item.path}
              className={`d-flex align-items-center ${location.pathname === item.path ? 'active' : ''}`}
              style={{ color: 'rgba(255,255,255,0.8)' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              <item.icon size={20} className="me-3" style={{ minWidth: '20px' }} />
              {sidebarOpen && <span>{item.label}</span>}
            </Nav.Link>
          ))}
        </Nav>
      </div>

      {/* Основной контент */}
      <div className="flex-grow-1" style={{ backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
        {/* Верхняя панель */}
        <Navbar bg="white" className="px-4 py-3 shadow-sm">
          <Container fluid>
            <Navbar.Brand>
              <button
                className="btn btn-link"
                onClick={() => setMobileMenuOpen(true)}
              >
                <FiMenu size={20} />
              </button>
            </Navbar.Brand>

            <Navbar className="ms-auto">
              <NavDropdown
                title={
                  <span className="d-flex align-items-center">
                    <div
                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2"
                      style={{ width: '36px', height: '36px' }}
                    >
                      {user?.username?.charAt(0).toUpperCase()}
                    </div>
                    <span className="d-none d-md-inline">{user?.username}</span>
                  </span>
                }
                align="end"
              >
                <NavDropdown.Header>
                  {user?.email}
                </NavDropdown.Header>
                <NavDropdown.Item onClick={() => navigate('/profile')}>
                  <FiSettings className="me-2" />
                  Профиль
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  <FiLogOut className="me-2" />
                  Выйти
                </NavDropdown.Item>
              </NavDropdown>
            </Navbar>
          </Container>
        </Navbar>

        {/* Контент страницы */}
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;
