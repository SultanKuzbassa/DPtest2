import React, { useEffect, useState } from 'react';
import { Container, Card, Button, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Profile = () => {
  const { isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      axios
        .get(`${API_URL}/auth/profile`)
        .then((res) => setProfile(res.data))
        .catch(() => setError('Не удалось загрузить профиль'))
        .finally(() => setLoading(false));
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <Layout>
        <Spinner animation="border" />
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

  return (
    <Layout>
      <Container className="mt-4">
        <Card>
          <Card.Header>Профиль</Card.Header>
          <Card.Body>
            <Card.Text>
              <strong>Имя:</strong> {profile?.username || ''}
            </Card.Text>
            <Card.Text>
              <strong>Электронная почта:</strong> {profile?.email || ''}
            </Card.Text>
            <Card.Text>
              <strong>Дата создания:</strong> {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('ru-RU') : ''}
            </Card.Text>
            {/* Add more fields as needed */}
            <Button variant="primary" disabled>
              Изменить профиль (пока не реализовано)
            </Button>
          </Card.Body>
        </Card>
      </Container>
    </Layout>
  );
};

export default Profile;
