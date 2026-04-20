import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Form, Row, Col, Badge, Modal, Alert, Dropdown, ProgressBar } from 'react-bootstrap';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiChevronDown, FiX, FiClock, FiCheck } from 'react-icons/fi';
import axios from 'axios';
import Layout from '../components/Layout';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [editingGoal, setEditingGoal] = useState(null);

  // Фильтры
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    category: '',
    search: ''
  });

  // Форма
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    status: 'planned',
    priority: 'medium',
    start_date: '',
    end_date: '',
    subgoals: []
  });

  const [newSubgoal, setNewSubgoal] = useState('');

  useEffect(() => {
    loadGoals();
    loadCategories();
  }, [filters]);

  const loadGoals = async () => {
    try {
      const params = new URLSearchParams(filters);
      const { data } = await axios.get(`${API_URL}/goals?${params}`);
      let fetchedGoals = data.goals;
      // If filter does not explicitly request completed, hide completed goals
      if (!filters.status || filters.status !== 'completed') {
        fetchedGoals = fetchedGoals.filter(goal => goal.status !== 'completed');
      }
      const sortedGoals = fetchedGoals.sort((a, b) => {
        const order = { high: 1, medium: 2, low: 3 };
        return (order[a.priority] || 2) - (order[b.priority] || 2);
      });
      setGoals(sortedGoals);
    } catch (err) {
      setError('Ошибка загрузки целей');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/categories`);
      setCategories(data.categories);
    } catch (err) {
      console.error('Ошибка загрузки категорий');
    }
  };

  const handleOpenModal = (goal = null) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        title: goal.title,
        description: goal.description || '',
        category_id: goal.category_id || '',
        status: goal.status,
        priority: goal.priority,
        start_date: goal.start_date || '',
        end_date: goal.end_date || '',
        subgoals: goal.subgoals || []
      });
    } else {
      setEditingGoal(null);
      setFormData({
        title: '',
        description: '',
        category_id: '',
        status: 'planned',
        priority: 'medium',
        start_date: '',
        end_date: '',
        subgoals: []
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGoal) {
        await axios.put(`${API_URL}/goals/${editingGoal.id}`, formData);
      } else {
        await axios.post(`${API_URL}/goals`, formData);
      }
      setShowModal(false);
      loadGoals();
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || 'Ошибка сохранения');
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_URL}/goals/${selectedGoal.id}`);
      setShowDeleteModal(false);
      setSelectedGoal(null);
      loadGoals();
    } catch (err) {
      setError('Ошибка удаления');
    }
  };

  const handleComplete = async (goalId) => {
    try {
      await axios.put(`${API_URL}/goals/${goalId}`, { status: 'completed' });
      loadGoals();
    } catch (err) {
      console.error('Error marking goal completed', err);
    }
  };


  const addSubgoal = () => {
    if (newSubgoal.trim()) {
      setFormData({
        ...formData,
        subgoals: [...formData.subgoals, { title: newSubgoal.trim(), is_completed: false }]
      });
      setNewSubgoal('');
    }
  };

  const removeSubgoal = (index) => {
    setFormData({
      ...formData,
      subgoals: formData.subgoals.filter((_, i) => i !== index)
    });
  };

  const toggleSubgoal = async (goalId, subgoalId, isCompleted) => {
    try {
      await axios.put(`${API_URL}/goals/${goalId}/subgoals/${subgoalId}`, {
        is_completed: !isCompleted
      });
      loadGoals();
    } catch (err) {
      console.error('Ошибка обновления подцели');
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      planned: { label: 'Запланирована', class: 'status-planned' },
      in_progress: { label: 'В процессе', class: 'status-in_progress' },
      completed: { label: 'Выполнена', class: 'status-completed' }
    };
    return map[status] || map.planned;
  };

  const getPriorityBadge = (priority) => {
    const map = {
      high: 'Высокий',
      medium: 'Средний',
      low: 'Низкий'
    };
    return map[priority] || map.medium;
  };

  return (
    <Layout>
      <Container fluid className="fade-in">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Мои цели</h2>
          <Button variant="primary" onClick={() => handleOpenModal()}>
            <FiPlus className="me-2" />
            Добавить цель
          </Button>
        </div>

        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

        {/* Фильтры */}
        <Card className="mb-4">
          <Card.Body>
            <Row className="g-3">
              <Col md={3}>
                <Form.Control
                  placeholder="Поиск..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  prefix={<FiSearch />}
                />
              </Col>
              <Col md={2}>
                <Form.Select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">Все статусы</option>
                  <option value="planned">Запланирована</option>
                  <option value="in_progress">В процессе</option>
                  <option value="completed">Выполнена</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Form.Select
                  value={filters.priority}
                  onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                >
                  <option value="">Все приоритеты</option>
                  <option value="high">Высокий</option>
                  <option value="medium">Средний</option>
                  <option value="low">Низкий</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Select
                  value={filters.category}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                >
                  <option value="">Все категории</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </Form.Select>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Список целей */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
          </div>
        ) : goals.length === 0 ? (
          <Card className="text-center py-5">
            <Card.Body>
              <h5 className="text-muted">Целей пока нет</h5>
              <p className="text-muted">Создайте первую цель!</p>
              <Button variant="primary" onClick={() => handleOpenModal()}>
                <FiPlus className="me-2" />
                Добавить цель
              </Button>
            </Card.Body>
          </Card>
        ) : (
          <Row className="g-4">
            {goals.map((goal) => {
              const statusInfo = getStatusBadge(goal.status);
              return (
                <Col key={goal.id} md={6} lg={4}>
                  <Card className={`goal-item priority-${goal.priority} h-100`}>
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <Badge bg={goal.category_color || 'secondary'} className="mb-2" style={{ backgroundColor: '#e9ecef', color: '#212529', padding: '0.25rem 0.5rem' }}>
                          {goal.category_name || 'Без категории'}
                        </Badge>
                        <Dropdown>
                        {goal.status !== 'completed' && (
                          <Button variant="outline-success" size="sm" className="ms-2" onClick={() => handleComplete(goal.id)}>
                            <FiCheck />
                          </Button>
                        )}
                          <Dropdown.Toggle variant="link" className="text-muted p-0">
                            <FiChevronDown />
                          </Dropdown.Toggle>
                          <Dropdown.Menu>
                            <Dropdown.Item onClick={() => handleOpenModal(goal)}>
                              <FiEdit className="me-2" />
                              Редактировать
                            </Dropdown.Item>
                            <Dropdown.Item
                              onClick={() => { setSelectedGoal(goal); setShowDeleteModal(true); }}
                              className="text-danger"
                            >
                              <FiTrash2 className="me-2" />
                              Удалить
                            </Dropdown.Item>
                          </Dropdown.Menu>
                        </Dropdown>
                      </div>

                      <Card.Title className="mb-2">{goal.title}</Card.Title>
                      {goal.description && (
                        <Card.Text className="text-muted small mb-3">
                          {goal.description.substring(0, 100)}
                          {goal.description.length > 100 && '...'}
                        </Card.Text>
                      )}

                      {goal.subgoals && goal.subgoals.length > 0 && (
                        <div className="mb-3">
                          <div className="d-flex justify-content-between mb-1">
                            <small className="text-muted">Прогресс</small>
                            <small className="fw-bold">{goal.progress}%</small>
                          </div>
                          <ProgressBar now={goal.progress} style={{ height: '8px' }} />
                        </div>
                      )}

                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <Badge className={statusInfo.class} style={{ backgroundColor: '#e9ecef', color: '#212529', padding: '0.25rem 0.5rem' }}>{statusInfo.label}</Badge>
                        <Badge className={`priority-badge priority-${goal.priority}`}>
                          {getPriorityBadge(goal.priority)}
                        </Badge>
                      </div>

                      {goal.end_date && (
                        <div className="small text-muted mb-3">
                          <FiClock className="me-1" />
                          Дедлайн: {format(new Date(goal.end_date), 'dd MMMM yyyy', { locale: ru })}
                        </div>
                      )}

                      {/* Подцели */}
                      {goal.subgoals?.length > 0 && (
                        <div className="mt-3 pt-3 border-top">
                          <small className="text-muted d-block mb-2">Этапы:</small>
                          {goal.subgoals.map((sg) => (
                            <div key={sg.id} className="d-flex align-items-center mb-1">
                              <Form.Check
                                type="checkbox"
                                checked={sg.is_completed}
                                onChange={() => toggleSubgoal(goal.id, sg.id, sg.is_completed)}
                                className="me-2"
                              />
                              <small className={sg.is_completed ? 'text-muted text-decoration-line-through' : ''}>
                                {sg.title}
                              </small>
                            </div>
                          ))}
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}

        {/* Модальное окно создания/редактирования */}
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
          <Form onSubmit={handleSubmit}>
            <Modal.Header closeButton>
              <Modal.Title>{editingGoal ? 'Редактировать цель' : 'Новая цель'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form.Group className="mb-3">
                <Form.Label>Название *</Form.Label>
                <Form.Control
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Описание</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Категория</Form.Label>
                    <Form.Select
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    >
                      <option value="">Без категории</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Приоритет</Form.Label>
                    <Form.Select
                      value={formData.priority}
                      onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    >
                      <option value="low">Низкий</option>
                      <option value="medium">Средний</option>
                      <option value="high">Высокий</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Статус</Form.Label>
                    <Form.Select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="planned">Запланирована</option>
                      <option value="in_progress">В процессе</option>
                      <option value="completed">Выполнена</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Дата начала</Form.Label>
                    <Form.Control
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Дедлайн</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </Form.Group>

              {/* Подцели */}
              <Form.Group className="mb-3">
                <Form.Label>Этапы (подцели)</Form.Label>
                <div className="d-flex mb-2">
                  <Form.Control
                    placeholder="Добавить этап"
                    value={newSubgoal}
                    onChange={(e) => setNewSubgoal(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSubgoal())}
                  />
                  <Button variant="outline-primary" className="ms-2" onClick={addSubgoal}>
                    <FiPlus />
                  </Button>
                </div>
                {formData.subgoals.map((sg, index) => (
                  <div key={index} className="d-flex justify-content-between align-items-center mb-1 p-2 bg-light rounded">
                    <span>{sg.title}</span>
                    <Button variant="link" size="sm" onClick={() => removeSubgoal(index)}>
                      <FiX />
                    </Button>
                  </div>
                ))}
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Отмена
              </Button>
              <Button variant="primary" type="submit">
                {editingGoal ? 'Сохранить' : 'Создать'}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Модальное окно удаления */}
        <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Удаление цели</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Вы уверены, что хотите удалить цель "{selectedGoal?.title}"?
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
              Отмена
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Удалить
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </Layout>
  );
};

export default Goals;
