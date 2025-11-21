import pytest
from app.models import List

def test_create_list(client, auth_headers, sample_board):
    """Test creating a list"""
    response = client.post('/api/lists', headers=auth_headers, json={
        'title': 'To Do',
        'board_id': sample_board.id
    })

    assert response.status_code == 201
    data = response.get_json()
    assert data['title'] == 'To Do'
    assert data['board_id'] == sample_board.id
    assert data['position'] == 0

def test_create_list_invalid_board(client, auth_headers):
    """Test creating list with invalid board"""
    response = client.post('/api/lists', headers=auth_headers, json={
        'title': 'To Do',
        'board_id': 9999
    })

    assert response.status_code == 404

def test_update_list(client, auth_headers, sample_list):
    """Test updating a list"""
    response = client.put(f'/api/lists/{sample_list.id}', headers=auth_headers, json={
        'title': 'Updated List'
    })

    assert response.status_code == 200
    data = response.get_json()
    assert data['title'] == 'Updated List'

def test_update_list_position(client, auth_headers, sample_board):
    """Test updating list position"""
    # Create multiple lists
    lists = []
    for i in range(3):
        response = client.post('/api/lists', headers=auth_headers, json={
            'title': f'List {i}',
            'board_id': sample_board.id
        })
        lists.append(response.get_json())

    # Move first list to position 2
    response = client.patch(f'/api/lists/{lists[0]["id"]}/position', headers=auth_headers, json={
        'position': 2
    })

    assert response.status_code == 200
    data = response.get_json()
    assert data['position'] == 2

def test_delete_list(client, auth_headers, sample_list):
    """Test deleting a list"""
    list_id = sample_list.id
    response = client.delete(f'/api/lists/{list_id}', headers=auth_headers)

    assert response.status_code == 200

    # Verify positions are updated
    from app import db
    from app.models import List
    remaining_lists = List.query.filter_by(board_id=sample_list.board_id).all()
    # Since we only had one list, there should be none left
    assert len(remaining_lists) == 0

def test_list_cascade_delete(client, auth_headers, sample_list, sample_card):
    """Test that deleting list deletes all cards"""
    list_id = sample_list.id

    response = client.delete(f'/api/lists/{list_id}', headers=auth_headers)
    assert response.status_code == 200

    # Verify cards are also deleted
    from app import db
    from app.models import Card
    assert Card.query.filter_by(list_id=list_id).count() == 0
