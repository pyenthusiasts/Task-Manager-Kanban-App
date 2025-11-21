import pytest
from app.models import Board

def test_create_board(client, auth_headers):
    """Test creating a board"""
    response = client.post('/api/boards', headers=auth_headers, json={
        'title': 'My Board',
        'description': 'Board description',
        'background_color': '#FF5733'
    })

    assert response.status_code == 201
    data = response.get_json()
    assert data['title'] == 'My Board'
    assert data['description'] == 'Board description'
    assert data['background_color'] == '#FF5733'

def test_create_board_unauthorized(client):
    """Test creating board without auth"""
    response = client.post('/api/boards', json={
        'title': 'My Board'
    })

    assert response.status_code == 401

def test_get_boards(client, auth_headers, sample_board):
    """Test getting all boards"""
    response = client.get('/api/boards', headers=auth_headers)

    assert response.status_code == 200
    data = response.get_json()
    assert len(data) >= 1
    assert data[0]['title'] == 'Test Board'

def test_get_board_with_lists(client, auth_headers, sample_board, sample_list, sample_card):
    """Test getting board with lists and cards"""
    response = client.get(f'/api/boards/{sample_board.id}', headers=auth_headers)

    assert response.status_code == 200
    data = response.get_json()
    assert data['title'] == 'Test Board'
    assert 'lists' in data
    assert len(data['lists']) == 1
    assert data['lists'][0]['title'] == 'Test List'
    assert len(data['lists'][0]['cards']) == 1

def test_get_nonexistent_board(client, auth_headers):
    """Test getting nonexistent board"""
    response = client.get('/api/boards/9999', headers=auth_headers)

    assert response.status_code == 404

def test_update_board(client, auth_headers, sample_board):
    """Test updating a board"""
    response = client.put(f'/api/boards/{sample_board.id}', headers=auth_headers, json={
        'title': 'Updated Board',
        'background_color': '#00FF00'
    })

    assert response.status_code == 200
    data = response.get_json()
    assert data['title'] == 'Updated Board'
    assert data['background_color'] == '#00FF00'

def test_delete_board(client, auth_headers, sample_board):
    """Test deleting a board"""
    response = client.delete(f'/api/boards/{sample_board.id}', headers=auth_headers)

    assert response.status_code == 200

    # Verify board is deleted
    response = client.get(f'/api/boards/{sample_board.id}', headers=auth_headers)
    assert response.status_code == 404

def test_board_cascade_delete(client, auth_headers, sample_board, sample_list, sample_card):
    """Test that deleting board deletes all lists and cards"""
    board_id = sample_board.id

    response = client.delete(f'/api/boards/{board_id}', headers=auth_headers)
    assert response.status_code == 200

    # Verify lists are also deleted (implicitly through cascade)
    from app import db
    from app.models import List, Card
    assert List.query.filter_by(board_id=board_id).count() == 0
    assert Card.query.filter_by(list_id=sample_list.id).count() == 0
