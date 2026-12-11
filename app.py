"""
============================================
LUXE 3D SALON - Python Backend (Flask)
============================================
Handles:
  - Serving static frontend files
  - Contact form submissions (API endpoint)
  - Saving inquiries to a local JSON file (for demo purposes)
"""

import os
import json
import re
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

# ---------- APP CONFIG ----------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)

app = Flask(
    __name__,
    static_folder=os.path.join(PROJECT_ROOT),
    static_url_path=''
)
CORS(app)

DATA_DIR = os.path.join(BASE_DIR, 'data')
INQUIRIES_FILE = os.path.join(DATA_DIR, 'inquiries.json')
os.makedirs(DATA_DIR, exist_ok=True)


# ---------- HELPERS ----------
def load_inquiries():
    """Load existing inquiries from JSON file."""
    if not os.path.exists(INQUIRIES_FILE):
        return []
    try:
        with open(INQUIRIES_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (json.JSONDecodeError, IOError):
        return []


def save_inquiry(inquiry):
    """Append a new inquiry to the JSON file."""
    inquiries = load_inquiries()
    inquiries.append(inquiry)
    with open(INQUIRIES_FILE, 'w', encoding='utf-8') as f:
        json.dump(inquiries, f, indent=2, ensure_ascii=False)


def validate_inquiry(data):
    """Validate incoming form data. Returns (is_valid, error_message)."""
    required = ['name', 'email', 'message']
    for field in required:
        if not data.get(field) or not str(data[field]).strip():
            return False, f"'{field}' is required."

    email = str(data['email']).strip()
    email_pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    if not re.match(email_pattern, email):
        return False, "Invalid email address format."

    # Length guards
    if len(data['name']) > 100:
        return False, "Name is too long."
    if len(data['message']) > 2000:
        return False, "Message is too long (max 2000 characters)."

    return True, None


# ---------- ROUTES ----------

@app.route('/')
def index():
    """Serve the main index.html."""
    return send_from_directory(PROJECT_ROOT, 'index.html')


@app.route('/api/contact', methods=['POST'])
def contact():
    """Handle contact form submission."""
    try:
        data = request.get_json(silent=True)
        if not data:
            return jsonify({
                'success': False,
                'message': 'Invalid JSON payload.'
            }), 400

        is_valid, error = validate_inquiry(data)
        if not is_valid:
            return jsonify({
                'success': False,
                'message': error
            }), 400

        # Build inquiry record
        inquiry = {
            'id': f"INQ-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            'name': str(data['name']).strip(),
            'email': str(data['email']).strip().lower(),
            'phone': str(data.get('phone', '')).strip(),
            'service': str(data.get('service', 'Not specified')).strip(),
            'message': str(data['message']).strip(),
            'submitted_at': datetime.now().isoformat(),
            'ip_address': request.remote_addr
        }

        save_inquiry(inquiry)

        return jsonify({
            'success': True,
            'message': 'Inquiry received successfully.',
            'inquiry_id': inquiry['id']
        }), 200

    except Exception as exc:
        app.logger.exception('Contact form error')
        return jsonify({
            'success': False,
            'message': 'An internal error occurred. Please try again.'
        }), 500


@app.route('/api/inquiries', methods=['GET'])
def list_inquiries():
    """Simple admin endpoint to list all inquiries (demo only)."""
    return jsonify({
        'success': True,
        'count': len(load_inquiries()),
        'inquiries': load_inquiries()
    }), 200


@app.route('/api/health', methods=['GET'])
def health():
    """Health-check endpoint."""
    return jsonify({
        'status': 'ok',
        'service': 'Luxe 3D Salon API',
        'timestamp': datetime.now().isoformat()
    }), 200


# ---------- ENTRY POINT ----------
if __name__ == '__main__':
    print("=" * 55)
    print("  LUXE 3D SALON  —  Python Backend")
    print("=" * 55)
    print(f"  Serving from: {PROJECT_ROOT}")
    print(f"  Inquiries saved to: {INQUIRIES_FILE}")
    print("  Open http://127.0.0.1:5000 in your browser")
    print("=" * 55)
    app.run(host='0.0.0.0', port=5000, debug=True)
