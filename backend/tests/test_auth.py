import pytest
from app.models import User

def test_register_success(client):
    """Test successful user registration"""
    response = client.post('/api/auth/register', json={
        'username': 'newuser',
        'email': 'new@example.com',
        'password': 'password123'
    })

    assert response.status_code == 201
    data = response.get_json()
    assert 'access_token' in data
    assert 'refresh_token' in data
    assert data['user']['username'] == 'newuser'
    assert data['user']['email'] == 'new@example.com'

def test_register_duplicate_email(client, sample_user):
    """Test registration with duplicate email"""
    response = client.post('/api/auth/register', json={
        'username': 'newuser',
        'email': 'test@example.com',
        'password': 'password123'
    })

    assert response.status_code == 409
    data = response.get_json()
    assert 'Email already registered' in data['error']

def test_register_duplicate_username(client, sample_user):
    """Test registration with duplicate username"""
    response = client.post('/api/auth/register', json={
        'username': 'testuser',
        'email': 'new@example.com',
        'password': 'password123'
    })

    assert response.status_code == 409
    data = response.get_json()
    assert 'Username already taken' in data['error']

def test_register_invalid_email(client):
    """Test registration with invalid email"""
    response = client.post('/api/auth/register', json={
        'username': 'newuser',
        'email': 'invalid-email',
        'password': 'password123'
    })

    assert response.status_code == 400

def test_register_short_password(client):
    """Test registration with short password"""
    response = client.post('/api/auth/register', json={
        'username': 'newuser',
        'email': 'new@example.com',
        'password': '12345'
    })

    assert response.status_code == 400

def test_login_success(client, sample_user):
    """Test successful login"""
    response = client.post('/api/auth/login', json={
        'email': 'test@example.com',
        'password': 'password123'
    })

    assert response.status_code == 200
    data = response.get_json()
    assert 'access_token' in data
    assert 'refresh_token' in data
    assert data['user']['email'] == 'test@example.com'

def test_login_wrong_password(client, sample_user):
    """Test login with wrong password"""
    response = client.post('/api/auth/login', json={
        'email': 'test@example.com',
        'password': 'wrongpassword'
    })

    assert response.status_code == 401
    data = response.get_json()
    assert 'Invalid email or password' in data['error']

def test_login_nonexistent_user(client):
    """Test login with nonexistent user"""
    response = client.post('/api/auth/login', json={
        'email': 'nonexistent@example.com',
        'password': 'password123'
    })

    assert response.status_code == 401

def test_get_current_user(client, auth_headers):
    """Test getting current user info"""
    response = client.get('/api/auth/me', headers=auth_headers)

    assert response.status_code == 200
    data = response.get_json()
    assert data['username'] == 'testuser'
    assert data['email'] == 'test@example.com'

def test_get_current_user_unauthorized(client):
    """Test getting current user without token"""
    response = client.get('/api/auth/me')

    assert response.status_code == 401

def test_password_hashing(app, sample_user):
    """Test that passwords are properly hashed"""
    assert sample_user.password_hash != 'password123'
    assert sample_user.check_password('password123')
    assert not sample_user.check_password('wrongpassword')
