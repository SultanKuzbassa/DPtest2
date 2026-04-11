import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Spinner, Alert, ProgressBar } from 'react-bootstrap';
import { FiTarget, FiCheckCircle, FiClock } from 'react-icons/fi';
import axios from 'axios';
import Layout from '../components/Layout';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/goals/stats`);
      setStats(data);
    } catch (err) {
      setError('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
          <Spinner animation="border" variant="primary" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Alert variant="danger">{error}</Alert>
      </Layout>
    );
  }

  const statCards = [
    {
      title: 'Всего целей',
      value: stats?.total || 0,
      icon: FiTarget,
      color: '#3498db',
      bgColor: 'rgba(52, 152, 219, 0.1)'
    },
    {
      title: 'В процессе',
      value: stats?.byStatus?.in_progress || 0,
      icon: FiClock,
      color: '#f39c12',
      bgColor: 'rgba(243, 156, 18, 0.1)'
    },
    {
      title: 'Выполнено',
      value: stats?.byStatus?.completed || 0,
      icon: FiCheckCircle,
      color: '#27ae60',
      bgColor: 'rgba(39, 174, 96, 0.1)'
    }
  ];

  return (
    <Layout>
      <Container fluid>
        <div className="fade-in">
          <h2 className="mb-4">Дашборд</h2>

          {/* Карточки статистики */}
          <Row className="g-4 mb-4">
            {statCards.map((stat, index) => (
              <Col key={index} xs={12} sm={6} lg={3}>
                <Card className="stat-card h-100">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <div className="stat-label mb-1 text-muted small">{stat.title}</div>
                        <div className="stat-value" style={{ color: stat.color, fontSize: 'clamp(1.25rem, 4vw, 2rem)' }}>
                          {stat.value}
                        </div>
                      </div>
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: 'clamp(48px, 12vw, 60px)',
                          height: 'clamp(48px, 12vw, 60px)',
                          backgroundColor: stat.bgColor
                        }}
                      >
                        <stat.icon size={24} color={stat.color} />
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {/* Ближайшие дедлайны */}
          {stats?.upcomingDeadlines?.length > 0 && (
            <Row>
              <Col lg={8}>
                <Card className="mb-4">
                  <Card.Header className="bg-white border-0">
                    <h5 className="mb-0">📅 Ближайшие дедлайны</h5>
                  </Card.Header>
                  <Card.Body>
                    {stats.upcomingDeadlines.map((goal) => (
                      <div
                        key={goal.id}
                        className="d-flex justify-content-between align-items-center py-3 border-bottom"
                      >
                        <div>
                          <h6 className="mb-1">{goal.title}</h6>
                          <small className="text-muted">
                            Дедлайн: {new Date(goal.end_date).toLocaleDateString('ru-RU')}
                          </small>
                        </div>
                                              </div>
                    ))}
                  </Card.Body>
                </Card>
              </Col>

              {/* Распределение по приоритетам */}
              <Col lg={4}>
                <Card>
                  <Card.Header className="bg-white border-0">
                    <h5 className="mb-0">📊 По приоритетам</h5>
                  </Card.Header>
                  <Card.Body>
                    {Object.entries(stats?.byPriority || {}).map(([priority, count]) => (
                      <div key={priority} className="d-flex justify-content-between align-items-center mb-3">
                        <span className="badge priority-badge priority-{priority}">
                          {priority === 'high' ? 'Высокий' : priority === 'medium' ? 'Средний' : 'Низкий'}
                        </span>
                        <span className="fw-bold">{count}</span>
                      </div>
                    ))}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}

          {/* По категориям */}
          {stats?.byCategory?.length > 0 && (
            <Row>
              <Col>
                <Card>
                  <Card.Header className="bg-white border-0">
                    <h5 className="mb-0">📁 По категориям</h5>
                  </Card.Header>
                  <Card.Body>
                    <div className="d-flex flex-wrap gap-2">
                      {stats.byCategory.map((cat) => (
                        <span
                          key={cat.id}
                          className="badge px-3 py-2"
                          style={{ backgroundColor: cat.color, color: 'white' }}
                        >
                          {cat.name}: {cat.count}
                        </span>
                      ))}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          )}
        </div>
      </Container>
    </Layout>
  );
};

export default Dashboard;
