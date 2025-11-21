from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import List, Board
from marshmallow import Schema, fields, validate, ValidationError

bp = Blueprint('lists', __name__, url_prefix='/api/lists')

class ListSchema(Schema):
    title = fields.Str(required=True, validate=validate.Length(min=1, max=200))
    board_id = fields.Int(required=True)
    position = fields.Int()

class UpdatePositionSchema(Schema):
    position = fields.Int(required=True)

@bp.route('', methods=['POST'])
@jwt_required()
def create_list():
    """Create a new list"""
    current_user_id = get_jwt_identity()

    try:
        data = ListSchema().load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    # Verify board ownership
    board = Board.query.filter_by(id=data['board_id'], user_id=current_user_id).first()
    if not board:
        return jsonify({'error': 'Board not found'}), 404

    # Get position (default to end)
    if 'position' not in data:
        max_position = db.session.query(db.func.max(List.position)).filter_by(board_id=data['board_id']).scalar()
        data['position'] = (max_position or -1) + 1

    new_list = List(
        title=data['title'],
        board_id=data['board_id'],
        position=data['position']
    )

    db.session.add(new_list)
    db.session.commit()

    return jsonify(new_list.to_dict(include_cards=True)), 201

@bp.route('/<int:list_id>', methods=['PUT'])
@jwt_required()
def update_list(list_id):
    """Update a list"""
    current_user_id = get_jwt_identity()

    list_obj = List.query.join(Board).filter(
        List.id == list_id,
        Board.user_id == current_user_id
    ).first()

    if not list_obj:
        return jsonify({'error': 'List not found'}), 404

    try:
        data = ListSchema(partial=True).load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    if 'title' in data:
        list_obj.title = data['title']
    if 'position' in data:
        list_obj.position = data['position']

    db.session.commit()

    return jsonify(list_obj.to_dict()), 200

@bp.route('/<int:list_id>/position', methods=['PATCH'])
@jwt_required()
def update_list_position(list_id):
    """Update list position for drag and drop"""
    current_user_id = get_jwt_identity()

    list_obj = List.query.join(Board).filter(
        List.id == list_id,
        Board.user_id == current_user_id
    ).first()

    if not list_obj:
        return jsonify({'error': 'List not found'}), 404

    try:
        data = UpdatePositionSchema().load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    old_position = list_obj.position
    new_position = data['position']

    # Update positions of other lists
    if new_position > old_position:
        # Moving down - shift lists up
        List.query.filter(
            List.board_id == list_obj.board_id,
            List.position > old_position,
            List.position <= new_position
        ).update({List.position: List.position - 1})
    elif new_position < old_position:
        # Moving up - shift lists down
        List.query.filter(
            List.board_id == list_obj.board_id,
            List.position >= new_position,
            List.position < old_position
        ).update({List.position: List.position + 1})

    list_obj.position = new_position
    db.session.commit()

    return jsonify(list_obj.to_dict()), 200

@bp.route('/<int:list_id>', methods=['DELETE'])
@jwt_required()
def delete_list(list_id):
    """Delete a list"""
    current_user_id = get_jwt_identity()

    list_obj = List.query.join(Board).filter(
        List.id == list_id,
        Board.user_id == current_user_id
    ).first()

    if not list_obj:
        return jsonify({'error': 'List not found'}), 404

    board_id = list_obj.board_id
    position = list_obj.position

    db.session.delete(list_obj)

    # Update positions of remaining lists
    List.query.filter(
        List.board_id == board_id,
        List.position > position
    ).update({List.position: List.position - 1})

    db.session.commit()

    return jsonify({'message': 'List deleted successfully'}), 200
