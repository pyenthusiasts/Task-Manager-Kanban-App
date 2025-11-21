import pytest
from app import create_app, db
from app.models import User, Board, List, Card

@pytest.fixture
def app():
    """Create application for testing"""
    app = create_app('test')

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    """Create test client"""
    return app.test_client()

@pytest.fixture
def runner(app):
    """Create test CLI runner"""
    return app.test_cli_runner()

@pytest.fixture
def auth_headers(client):
    """Create authenticated user and return auth headers"""
    # Register user
    response = client.post('/api/auth/register', json={
        'username': 'testuser',
        'email': 'test@example.com',
        'password': 'password123'
    })

    data = response.get_json()
    token = data['access_token']

    return {'Authorization': f'Bearer {token}'}

@pytest.fixture
def sample_user(app):
    """Create sample user"""
    user = User(username='testuser', email='test@example.com')
    user.set_password('password123')
    db.session.add(user)
    db.session.commit()
    return user

@pytest.fixture
def sample_board(app, sample_user):
    """Create sample board"""
    board = Board(
        title='Test Board',
        description='Test Description',
        user_id=sample_user.id
    )
    db.session.add(board)
    db.session.commit()
    return board

@pytest.fixture
def sample_list(app, sample_board):
    """Create sample list"""
    list_obj = List(
        title='Test List',
        position=0,
        board_id=sample_board.id
    )
    db.session.add(list_obj)
    db.session.commit()
    return list_obj

@pytest.fixture
def sample_card(app, sample_list):
    """Create sample card"""
    card = Card(
        title='Test Card',
        description='Test Description',
        position=0,
        list_id=sample_list.id
    )
    db.session.add(card)
    db.session.commit()
    return card
