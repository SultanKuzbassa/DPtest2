import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Button, Form, Badge, Modal, Alert, Pagination, Spinner } from 'react-bootstrap';
import { FiUserX, FiCheck, FiTrash2, FiSearch, FiPlus, FiUsers } from 'react-icons/fi';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Admin = () => {
  const { isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [blockedFilter, setBlockedFilter] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user'
  });

  useEffect(() => {
    if (!isAdmin) return;
    loadUsers();
  }, [pagination.page, search, roleFilter, blockedFilter]);

  const loadUsers = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...(search && { search }),
        ...(roleFilter && { role: roleFilter }),
        ...(blockedFilter !== '' && { is_blocked: blockedFilter })
      });

      const { data } = await axios.get(`${API_URL}/admin/users?${params}`);
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      setError('Ошибка загрузки пользователей');
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async (userId) => {
    try {
      await axios.put(`${API_URL}/admin/users/${userId}/block`);
      loadUsers();
    } catch (err) {
      setError('Ошибка блокировки');
    }
  };

  const handleUnblock = async (userId) => {
    try {
      await axios.put(`${API_URL}/admin/users/${userId}/unblock`);
      loadUsers();
    } catch (err) {
      setError('Ошибка разблокировки');
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API_URL}/admin/users/${selectedUser.id}`);
      setShowDeleteModal(false);
      setSelectedUser(null);
      loadUsers();
    } catch (err) {
      setError('Ошибка удаления');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/admin/users`, newUser);
      setShowCreateModal(false);
      setNewUser({ username: '', email: '', password: '', role: 'user' });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка создания');
    }
  };

  if (!isAdmin) {
    return (
      <Layout>
        <Alert variant="warning">Доступ запрещён. Требуются права администратора.</Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <Container fluid className="fade-in">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>
            <FiUsers className="me-2" />
            Управление пользователями
          </h2>
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            <FiPlus className="me-2" />
            Создать пользователя
          </Button>
        </div>

        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

        {/* Фильтры */}
        <Card className="mb-4">
          <Card.Body>
            <div className="d-flex flex-wrap gap-3">
              <Form.Control
                placeholder="Поиск по имени или email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ maxWidth: '300px' }}
                prefix={<FiSearch />}
              />
              <Form.Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                style={{ maxWidth: '200px' }}
              >
                <option value="">Все роли</option>
                <option value="user">Пользователь</option>
                <option value="admin">Администратор</option>
              </Form.Select>
              <Form.Select
                value={blockedFilter}
                onChange={(e) => setBlockedFilter(e.target.value)}
                style={{ maxWidth: '200px' }}
              >
                <option value="">Все статусы</option>
                <option value="false">Активные</option>
                <option value="true">Заблокированные</option>
              </Form.Select>
            </div>
          </Card.Body>
        </Card>

        {/* Таблица пользователей */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <>
            <Card>
              <Card.Body className="p-0">
                <Table responsive hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th>ID</th>
                      <th>Имя</th>
                      <th>Email</th>
                      <th>Роль</th>
                      <th>Целей</th>
                      <th>Статус</th>
                      <th>Дата регистрации</th>
                      <th className="text-end">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center py-4 text-muted">
                          Пользователи не найдены
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id}>
                          <td>{user.id}</td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div
                                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2"
                                style={{ width: '32px', height: '32px' }}
                              >
                                {user.username.charAt(0).toUpperCase()}
                              </div>
                              {user.username}
                            </div>
                          </td>
                          <td>{user.email}</td>
                          <td>
                            <Badge bg={user.role === 'admin' ? 'danger' : 'primary'}>
                              {user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                            </Badge>
                          </td>
                          <td>{user.goals_count || 0}</td>
                          <td>
                            {user.is_blocked ? (
                              <Badge bg="danger">Заблокирован</Badge>
                            ) : (
                              <Badge bg="success">Активен</Badge>
                            )}
                          </td>
                          <td>
                            {new Date(user.created_at).toLocaleDateString('ru-RU')}
                          </td>
                          <td className="text-end">
                            {user.role !== 'admin' && (
                              <>
                                {user.is_blocked ? (
                                  <Button
                                    variant="outline-success"
                                    size="sm"
                                    className="me-1"
                                    onClick={() => handleUnblock(user.id)}
                                  >
                                    <FiCheck />
                                  </Button>
                                ) : (
                                  <Button
                                    variant="outline-warning"
                                    size="sm"
                                    className="me-1"
                                    onClick={() => handleBlock(user.id)}
                                  >
                                    <FiUserX />
                                  </Button>
                                )}
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedUser(user);
                                    setShowDeleteModal(true);
                                  }}
                                >
                                  <FiTrash2 />
                                </Button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>

            {/* Пагинация */}
            {pagination.totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4">
                <Pagination>
                  <Pagination.First
                    onClick={() => setPagination({ ...pagination, page: 1 })}
                    disabled={pagination.page === 1}
                  />
                  <Pagination.Prev
                    onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                    disabled={pagination.page === 1}
                  />

                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum = i + 1;
                    if (pagination.totalPages > 5) {
                      if (pagination.page > 3) {
                        pageNum = pagination.page - 2 + i;
                      }
                      if (pageNum > pagination.totalPages) {
                        pageNum = pagination.totalPages - 4 + i;
                      }
                    }
                    return (
                      <Pagination.Item
                        key={pageNum}
                        active={pageNum === pagination.page}
                        onClick={() => setPagination({ ...pagination, page: pageNum })}
                      >
                        {pageNum}
                      </Pagination.Item>
                    );
                  })}

                  <Pagination.Next
                    onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                    disabled={pagination.page === pagination.totalPages}
                  />
                  <Pagination.Last
                    onClick={() => setPagination({ ...pagination, page: pagination.totalPages })}
                    disabled={pagination.page === pagination.totalPages}
                  />
                </Pagination>
              </div>
            )}

            <div className="text-center mt-3 text-muted">
              <small>
                Показано {users.length} из {pagination.total} пользователей
              </small>
            </div>
          </>
        )}

        {/* Модальное окно создания пользователя */}
        <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
          <Form onSubmit={handleCreateUser}>
            <Modal.Header closeButton>
              <Modal.Title>Создать пользователя</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form.Group className="mb-3">
                <Form.Label>Имя пользователя *</Form.Label>
                <Form.Control
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email *</Form.Label>
                <Form.Control
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Пароль *</Form.Label>
                <Form.Control
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Роль</Form.Label>
                <Form.Select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="user">Пользователь</option>
                  <option value="admin">Администратор</option>
                </Form.Select>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                Отмена
              </Button>
              <Button variant="primary" type="submit">
                Создать
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Модальное окно удаления */}
        <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>Удаление пользователя</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Вы уверены, что хотите удалить пользователя "{selectedUser?.username}"?
            <br />
            <small className="text-danger">
              Это действие удалит все цели и данные пользователя безвозвратно.
            </small>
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

export default Admin;
