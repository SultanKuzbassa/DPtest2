import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar, Doughnut } from 'react-chartjs-2';
import axios from 'axios';
import Layout from '../components/Layout';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Statistics = () => {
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
      setError('Ошибка загрузки статистики');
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

  // Данные для графика по статусам
  const statusData = {
    labels: ['Запланировано', 'В процессе', 'Выполнено'],
    datasets: [
      {
        label: 'Цели по статусам',
        data: [
          stats?.byStatus?.planned || 0,
          stats?.byStatus?.in_progress || 0,
          stats?.byStatus?.completed || 0
        ],
        backgroundColor: ['#3498db', '#f39c12', '#27ae60'],
        borderColor: ['#2980b9', '#e67e22', '#229954'],
        borderWidth: 2
      }
    ]
  };

  // Данные для графика по приоритетам
  const priorityData = {
    labels: ['Высокий', 'Средний', 'Низкий'],
    datasets: [
      {
        label: 'Цели по приоритетам',
        data: [
          stats?.byPriority?.high || 0,
          stats?.byPriority?.medium || 0,
          stats?.byPriority?.low || 0
        ],
        backgroundColor: ['#e74c3c', '#f39c12', '#27ae60'],
        borderColor: ['#c0392b', '#e67e22', '#229954'],
        borderWidth: 2
      }
    ]
  };

  // Данные для графика по категориям
  const categoryData = {
    labels: stats?.byCategory?.map(c => c.name) || [],
    datasets: [
      {
        label: 'Цели по категориям',
        data: stats?.byCategory?.map(c => c.count) || [],
        backgroundColor: stats?.byCategory?.map(c => c.color) || [],
        borderColor: stats?.byCategory?.map(c => adjustColor(c.color, -20)) || [],
        borderWidth: 2
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  return (
    <Layout>
      <Container fluid className="fade-in">
        <h2 className="mb-4">Статистика</h2>

        {/* Основные показатели */}
        <Row className="g-4 mb-4">
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h3 className="text-primary">{stats?.total || 0}</h3>
                <p className="text-muted mb-0">Всего целей</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h3 className="text-warning">{stats?.byStatus?.in_progress || 0}</h3>
                <p className="text-muted mb-0">В процессе</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="text-center">
              <Card.Body>
                <h3 className="text-success">{stats?.byStatus?.completed || 0}</h3>
                <p className="text-muted mb-0">Выполнено</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Графики */}
        <Row className="g-4">
          <Col lg={6}>
            <Card>
              <Card.Header className="bg-white border-0">
                <h5 className="mb-0">📊 По статусам</h5>
              </Card.Header>
              <Card.Body style={{ height: '300px' }}>
                <Doughnut data={statusData} options={chartOptions} />
              </Card.Body>
            </Card>
          </Col>

          <Col lg={6}>
            <Card>
              <Card.Header className="bg-white border-0">
                <h5 className="mb-0">🎯 По приоритетам</h5>
              </Card.Header>
              <Card.Body style={{ height: '300px' }}>
                <Pie data={priorityData} options={chartOptions} />
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* График по категориям */}
        {stats?.byCategory?.length > 0 && (
          <Row className="g-4 mt-4">
            <Col>
              <Card>
                <Card.Header className="bg-white border-0">
                  <h5 className="mb-0">📁 Распределение по категориям</h5>
                </Card.Header>
                <Card.Body style={{ height: '300px' }}>
                  <Bar
                    data={categoryData}
                    options={{
                      ...chartOptions,
                      plugins: {
                        ...chartOptions.plugins,
                        legend: { display: false }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: { stepSize: 1 }
                        }
                      }
                    }}
                  />
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        {/* Детальная статистика */}
        <Row className="g-4 mt-4">
          <Col md={6}>
            <Card>
              <Card.Header className="bg-white border-0">
                <h5 className="mb-0">📋 Детализация по статусам</h5>
              </Card.Header>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="status-badge status-planned">Запланировано</span>
                  <span className="fw-bold">{stats?.byStatus?.planned || 0} целей</span>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="status-badge status-in_progress">В процессе</span>
                  <span className="fw-bold">{stats?.byStatus?.in_progress || 0} целей</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="status-badge status-completed">Выполнено</span>
                  <span className="fw-bold">{stats?.byStatus?.completed || 0} целей</span>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col md={6}>
            <Card>
              <Card.Header className="bg-white border-0">
                <h5 className="mb-0">⚡ Детализация по приоритетам</h5>
              </Card.Header>
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="badge priority-badge priority-high">Высокий приоритет</span>
                  <span className="fw-bold">{stats?.byPriority?.high || 0} целей</span>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="badge priority-badge priority-medium">Средний приоритет</span>
                  <span className="fw-bold">{stats?.byPriority?.medium || 0} целей</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="badge priority-badge priority-low">Низкий приоритет</span>
                  <span className="fw-bold">{stats?.byPriority?.low || 0} целей</span>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </Layout>
  );
};

// Функция для затемнения/осветления цвета
function adjustColor(color, amount) {
  const num = parseInt(color.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 0xFF) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xFF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xFF) + amount));
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
}

export default Statistics;
