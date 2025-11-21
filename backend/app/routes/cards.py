from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import Card, List, Board, Label
from marshmallow import Schema, fields, validate, ValidationError

bp = Blueprint('cards', __name__, url_prefix='/api/cards')

class CardSchema(Schema):
    title = fields.Str(required=True, validate=validate.Length(min=1, max=200))
    description = fields.Str(allow_none=True)
    list_id = fields.Int(required=True)
    position = fields.Int()
    due_date = fields.DateTime(allow_none=True)
    completed = fields.Bool()

class UpdatePositionSchema(Schema):
    list_id = fields.Int(required=True)
    position = fields.Int(required=True)

class LabelSchema(Schema):
    name = fields.Str(required=True, validate=validate.Length(min=1, max=50))
    color = fields.Str(required=True, validate=validate.Regexp(r'^#[0-9A-Fa-f]{6}$'))

@bp.route('', methods=['POST'])
@jwt_required()
def create_card():
    """Create a new card"""
    current_user_id = get_jwt_identity()

    try:
        data = CardSchema().load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    # Verify list ownership
    list_obj = List.query.join(Board).filter(
        List.id == data['list_id'],
        Board.user_id == current_user_id
    ).first()

    if not list_obj:
        return jsonify({'error': 'List not found'}), 404

    # Get position (default to end)
    if 'position' not in data:
        max_position = db.session.query(db.func.max(Card.position)).filter_by(list_id=data['list_id']).scalar()
        data['position'] = (max_position or -1) + 1

    card = Card(
        title=data['title'],
        description=data.get('description'),
        list_id=data['list_id'],
        position=data['position'],
        due_date=data.get('due_date'),
        completed=data.get('completed', False)
    )

    db.session.add(card)
    db.session.commit()

    return jsonify(card.to_dict()), 201

@bp.route('/<int:card_id>', methods=['GET'])
@jwt_required()
def get_card(card_id):
    """Get a specific card"""
    current_user_id = get_jwt_identity()

    card = Card.query.join(List).join(Board).filter(
        Card.id == card_id,
        Board.user_id == current_user_id
    ).first()

    if not card:
        return jsonify({'error': 'Card not found'}), 404

    return jsonify(card.to_dict()), 200

@bp.route('/<int:card_id>', methods=['PUT'])
@jwt_required()
def update_card(card_id):
    """Update a card"""
    current_user_id = get_jwt_identity()

    card = Card.query.join(List).join(Board).filter(
        Card.id == card_id,
        Board.user_id == current_user_id
    ).first()

    if not card:
        return jsonify({'error': 'Card not found'}), 404

    try:
        data = CardSchema(partial=True).load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    if 'title' in data:
        card.title = data['title']
    if 'description' in data:
        card.description = data['description']
    if 'due_date' in data:
        card.due_date = data['due_date']
    if 'completed' in data:
        card.completed = data['completed']

    db.session.commit()

    return jsonify(card.to_dict()), 200

@bp.route('/<int:card_id>/position', methods=['PATCH'])
@jwt_required()
def update_card_position(card_id):
    """Update card position for drag and drop (including moving between lists)"""
    current_user_id = get_jwt_identity()

    card = Card.query.join(List).join(Board).filter(
        Card.id == card_id,
        Board.user_id == current_user_id
    ).first()

    if not card:
        return jsonify({'error': 'Card not found'}), 404

    try:
        data = UpdatePositionSchema().load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    old_list_id = card.list_id
    new_list_id = data['list_id']
    old_position = card.position
    new_position = data['position']

    # Verify new list ownership
    new_list = List.query.join(Board).filter(
        List.id == new_list_id,
        Board.user_id == current_user_id
    ).first()

    if not new_list:
        return jsonify({'error': 'Target list not found'}), 404

    if old_list_id == new_list_id:
        # Moving within same list
        if new_position > old_position:
            # Moving down - shift cards up
            Card.query.filter(
                Card.list_id == old_list_id,
                Card.position > old_position,
                Card.position <= new_position
            ).update({Card.position: Card.position - 1})
        elif new_position < old_position:
            # Moving up - shift cards down
            Card.query.filter(
                Card.list_id == old_list_id,
                Card.position >= new_position,
                Card.position < old_position
            ).update({Card.position: Card.position + 1})
    else:
        # Moving to different list
        # Update positions in old list
        Card.query.filter(
            Card.list_id == old_list_id,
            Card.position > old_position
        ).update({Card.position: Card.position - 1})

        # Update positions in new list
        Card.query.filter(
            Card.list_id == new_list_id,
            Card.position >= new_position
        ).update({Card.position: Card.position + 1})

        card.list_id = new_list_id

    card.position = new_position
    db.session.commit()

    return jsonify(card.to_dict()), 200

@bp.route('/<int:card_id>', methods=['DELETE'])
@jwt_required()
def delete_card(card_id):
    """Delete a card"""
    current_user_id = get_jwt_identity()

    card = Card.query.join(List).join(Board).filter(
        Card.id == card_id,
        Board.user_id == current_user_id
    ).first()

    if not card:
        return jsonify({'error': 'Card not found'}), 404

    list_id = card.list_id
    position = card.position

    db.session.delete(card)

    # Update positions of remaining cards
    Card.query.filter(
        Card.list_id == list_id,
        Card.position > position
    ).update({Card.position: Card.position - 1})

    db.session.commit()

    return jsonify({'message': 'Card deleted successfully'}), 200

@bp.route('/<int:card_id>/labels', methods=['POST'])
@jwt_required()
def add_label(card_id):
    """Add a label to a card"""
    current_user_id = get_jwt_identity()

    card = Card.query.join(List).join(Board).filter(
        Card.id == card_id,
        Board.user_id == current_user_id
    ).first()

    if not card:
        return jsonify({'error': 'Card not found'}), 404

    try:
        data = LabelSchema().load(request.json)
    except ValidationError as err:
        return jsonify({'error': 'Validation error', 'messages': err.messages}), 400

    label = Label(
        name=data['name'],
        color=data['color'],
        card_id=card_id
    )

    db.session.add(label)
    db.session.commit()

    return jsonify(label.to_dict()), 201

@bp.route('/labels/<int:label_id>', methods=['DELETE'])
@jwt_required()
def delete_label(label_id):
    """Delete a label"""
    current_user_id = get_jwt_identity()

    label = Label.query.join(Card).join(List).join(Board).filter(
        Label.id == label_id,
        Board.user_id == current_user_id
    ).first()

    if not label:
        return jsonify({'error': 'Label not found'}), 404

    db.session.delete(label)
    db.session.commit()

    return jsonify({'message': 'Label deleted successfully'}), 200
