import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Card, Alert, Container, Row, Col, Nav } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(username, email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card className="auth-card fade-in">
              <div className="text-center mb-4">
                <h1 className="text-primary mb-2">
                  <i className="bi bi-bullseye"></i> WebTracker
                </h1>
                <p className="text-muted">Система трекинга целей</p>
              </div>

              <Nav variant="pills" className="mb-4" activeKey={isLogin ? 'login' : 'register'}>
                <Nav.Item className="flex-fill">
                  <Nav.Link
                    href="#login"
                    onClick={(e) => { e.preventDefault(); setIsLogin(true); }}
                    className="text-center"
                  >
                    Вход
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item className="flex-fill">
                  <Nav.Link
                    href="#register"
                    onClick={(e) => { e.preventDefault(); setIsLogin(false); }}
                    className="text-center"
                  >
                    Регистрация
                  </Nav.Link>
                </Nav.Item>
              </Nav>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                {!isLogin && (
                  <Form.Group className="mb-3">
                    <Form.Label>Имя пользователя</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Введите имя"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </Form.Group>
                )}

                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Введите email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Пароль</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Введите пароль"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 mb-3"
                  disabled={loading}
                >
                  {loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
                </Button>
              </Form>

              <div className="text-center text-muted">
                <small>
                  {isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
                  <button
                    type="button"
                    className="btn btn-link p-0 border-0"
                    style={{ color: 'inherit', textDecoration: 'none' }}
                    onClick={(e) => { e.preventDefault(); setIsLogin(!isLogin); }}
                  >
                    {isLogin ? 'Зарегистрироваться' : 'Войти'}
                  </button>
                </small>
              </div>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Auth;
