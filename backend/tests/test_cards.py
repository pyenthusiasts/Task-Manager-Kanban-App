import pytest
from datetime import datetime, timedelta
from app.models import Card

def test_create_card(client, auth_headers, sample_list):
    """Test creating a card"""
    response = client.post('/api/cards', headers=auth_headers, json={
        'title': 'New Card',
        'description': 'Card description',
        'list_id': sample_list.id
    })

    assert response.status_code == 201
    data = response.get_json()
    assert data['title'] == 'New Card'
    assert data['description'] == 'Card description'
    assert data['list_id'] == sample_list.id

def test_create_card_with_due_date(client, auth_headers, sample_list):
    """Test creating card with due date"""
    due_date = (datetime.utcnow() + timedelta(days=7)).isoformat()

    response = client.post('/api/cards', headers=auth_headers, json={
        'title': 'Card with due date',
        'list_id': sample_list.id,
        'due_date': due_date
    })

    assert response.status_code == 201
    data = response.get_json()
    assert data['due_date'] is not None

def test_get_card(client, auth_headers, sample_card):
    """Test getting a card"""
    response = client.get(f'/api/cards/{sample_card.id}', headers=auth_headers)

    assert response.status_code == 200
    data = response.get_json()
    assert data['title'] == 'Test Card'

def test_update_card(client, auth_headers, sample_card):
    """Test updating a card"""
    response = client.put(f'/api/cards/{sample_card.id}', headers=auth_headers, json={
        'title': 'Updated Card',
        'completed': True
    })

    assert response.status_code == 200
    data = response.get_json()
    assert data['title'] == 'Updated Card'
    assert data['completed'] is True

def test_move_card_within_list(client, auth_headers, sample_list):
    """Test moving card within same list"""
    # Create multiple cards
    cards = []
    for i in range(3):
        response = client.post('/api/cards', headers=auth_headers, json={
            'title': f'Card {i}',
            'list_id': sample_list.id
        })
        cards.append(response.get_json())

    # Move first card to position 2
    response = client.patch(f'/api/cards/{cards[0]["id"]}/position', headers=auth_headers, json={
        'list_id': sample_list.id,
        'position': 2
    })

    assert response.status_code == 200
    data = response.get_json()
    assert data['position'] == 2

def test_move_card_between_lists(client, auth_headers, sample_board):
    """Test moving card between lists"""
    # Create two lists
    list1 = client.post('/api/lists', headers=auth_headers, json={
        'title': 'List 1',
        'board_id': sample_board.id
    }).get_json()

    list2 = client.post('/api/lists', headers=auth_headers, json={
        'title': 'List 2',
        'board_id': sample_board.id
    }).get_json()

    # Create card in list1
    card = client.post('/api/cards', headers=auth_headers, json={
        'title': 'Moving Card',
        'list_id': list1['id']
    }).get_json()

    # Move card to list2
    response = client.patch(f'/api/cards/{card["id"]}/position', headers=auth_headers, json={
        'list_id': list2['id'],
        'position': 0
    })

    assert response.status_code == 200
    data = response.get_json()
    assert data['list_id'] == list2['id']
    assert data['position'] == 0

def test_delete_card(client, auth_headers, sample_card):
    """Test deleting a card"""
    card_id = sample_card.id
    response = client.delete(f'/api/cards/{card_id}', headers=auth_headers)

    assert response.status_code == 200

def test_add_label_to_card(client, auth_headers, sample_card):
    """Test adding a label to a card"""
    response = client.post(f'/api/cards/{sample_card.id}/labels', headers=auth_headers, json={
        'name': 'Bug',
        'color': '#FF0000'
    })

    assert response.status_code == 201
    data = response.get_json()
    assert data['name'] == 'Bug'
    assert data['color'] == '#FF0000'

def test_delete_label(client, auth_headers, sample_card):
    """Test deleting a label"""
    # Add label first
    label = client.post(f'/api/cards/{sample_card.id}/labels', headers=auth_headers, json={
        'name': 'Feature',
        'color': '#00FF00'
    }).get_json()

    # Delete label
    response = client.delete(f'/api/cards/labels/{label["id"]}', headers=auth_headers)
    assert response.status_code == 200
