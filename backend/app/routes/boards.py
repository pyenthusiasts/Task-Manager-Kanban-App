from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Board, User
from marshmallow import Schema, fields, validate, ValidationError

bp = Blueprint('boards', __name__, url_prefix='/api/boards')

class BoardSchema(Schema):
    title = fields.Str(required=True, validate=validate.Length(min=1, max=200))
    description = fields.Str(allow_none=True)
    background_color = fields.Str(validate=validate.Regexp(r'^#[0-9A-Fa-f]{6}$'))

@bp.route('', methods=['GET'])
@jwt_required()
def get_boards():
    """Get all boards for current user"""
    current_user_id = get_jwt_identity()
    boards = Board.query.filter_by(user_id=current_user_id).order_by(Board.updated_at.desc()).all()
    return jsonify([board.to_dict() for board in boards]), 200

@bp.route('/<int:board_id>', methods=['GET'])
@jwt_required()
def get_board(board_id):
    """Get a specific board with all lists and cards"""
    current_user_id = get_jwt_identity()
    board = Board.query.filter_by(id=board_id, user_id=current_user_id).first()

    if not board:
        return jsonify({'error': 'Board not found'}), 404

    return jsonify(board.to_dict(include_lists=True)), 200

@bp.route('', methods=['POST'])
@jwt_required()
def create_board():
    """Create a new board"""
    current_user_id = get_jwt_identity()

    try:
        data = BoardSchema().load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    board = Board(
        title=data['title'],
        description=data.get('description'),
        background_color=data.get('background_color', '#0079bf'),
        user_id=current_user_id
    )

    db.session.add(board)
    db.session.commit()

    return jsonify(board.to_dict()), 201

@bp.route('/<int:board_id>', methods=['PUT'])
@jwt_required()
def update_board(board_id):
    """Update a board"""
    current_user_id = get_jwt_identity()
    board = Board.query.filter_by(id=board_id, user_id=current_user_id).first()

    if not board:
        return jsonify({'error': 'Board not found'}), 404

    try:
        data = BoardSchema(partial=True).load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    if 'title' in data:
        board.title = data['title']
    if 'description' in data:
        board.description = data['description']
    if 'background_color' in data:
        board.background_color = data['background_color']

    db.session.commit()

    return jsonify(board.to_dict()), 200

@bp.route('/<int:board_id>', methods=['DELETE'])
@jwt_required()
def delete_board(board_id):
    """Delete a board"""
    current_user_id = get_jwt_identity()
    board = Board.query.filter_by(id=board_id, user_id=current_user_id).first()

    if not board:
        return jsonify({'error': 'Board not found'}), 404

    db.session.delete(board)
    db.session.commit()

    return jsonify({'message': 'Board deleted successfully'}), 200
