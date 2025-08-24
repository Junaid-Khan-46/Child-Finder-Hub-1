import os
import json
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import face_recognition
from PIL import Image
import io
import base64
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("face_recognition_service.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Directory to store face encodings
ENCODINGS_DIR = 'face_encodings'
if not os.path.exists(ENCODINGS_DIR):
    os.makedirs(ENCODINGS_DIR)

# File to store mappings between encoding files and report IDs
MAPPINGS_FILE = os.path.join(ENCODINGS_DIR, 'mappings.json')
if not os.path.exists(MAPPINGS_FILE):
    with open(MAPPINGS_FILE, 'w') as f:
        json.dump({}, f)

def load_mappings():
    """Load the mappings between encoding files and report IDs"""
    try:
        with open(MAPPINGS_FILE, 'r') as f:
            return json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        return {}

def save_mappings(mappings):
    """Save the mappings between encoding files and report IDs"""
    with open(MAPPINGS_FILE, 'w') as f:
        json.dump(mappings, f)

def process_image(image_data):
    """Process image data from various formats"""
    if isinstance(image_data, str) and image_data.startswith('data:image'):
        # Handle base64 encoded image
        header, encoded = image_data.split(",", 1)
        image_data = base64.b64decode(encoded)
        img = Image.open(io.BytesIO(image_data))
        return np.array(img)
    elif isinstance(image_data, str) and os.path.exists(image_data):
        # Handle file path
        return face_recognition.load_image_file(image_data)
    else:
        # Handle binary data
        img = Image.open(io.BytesIO(image_data))
        return np.array(img)

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

@app.route('/encode', methods=['POST'])
def encode_face():
    """
    Encode a face from an image and store it
    
    Expected JSON payload:
    {
        "report_id": "unique_report_id",
        "image_data": "base64_encoded_image_or_file_path",
        "metadata": {
            "child_name": "Name",
            "age": 5,
            ...
        }
    }
    """
    try:
        data = request.json
        report_id = data.get('report_id')
        image_data = data.get('image_data')
        metadata = data.get('metadata', {})
        
        if not report_id or not image_data:
            return jsonify({"error": "Missing required fields"}), 400
        
        # Process the image
        try:
            img = process_image(image_data)
        except Exception as e:
            logger.error(f"Error processing image: {str(e)}")
            return jsonify({"error": f"Invalid image data: {str(e)}"}), 400
        
        # Find face locations in the image
        face_locations = face_recognition.face_locations(img)
        
        if not face_locations:
            return jsonify({"error": "No faces detected in the image"}), 400
        
        # Get face encodings
        face_encodings = face_recognition.face_encodings(img, face_locations)
        
        if not face_encodings:
            return jsonify({"error": "Failed to encode faces"}), 400
        
        # Save the face encoding
        encoding_file = os.path.join(ENCODINGS_DIR, f"{report_id}.npy")
        np.save(encoding_file, face_encodings[0])
        
        # Update mappings
        mappings = load_mappings()
        mappings[report_id] = {
            "encoding_file": encoding_file,
            "metadata": metadata,
            "timestamp": datetime.now().isoformat()
        }
        save_mappings(mappings)
        
        return jsonify({
            "success": True,
            "report_id": report_id,
            "face_count": len(face_locations)
        })
        
    except Exception as e:
        logger.error(f"Error in encode_face: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/match', methods=['POST'])
def match_face():
    """
    Match a face against stored encodings
    
    Expected JSON payload:
    {
        "image_data": "base64_encoded_image_or_file_path",
        "threshold": 0.6  # Optional, default is 0.6
    }
    """
    try:
        data = request.json
        image_data = data.get('image_data')
        threshold = float(data.get('threshold', 0.6))
        
        if not image_data:
            return jsonify({"error": "Missing image data"}), 400
        
        # Process the image
        try:
            img = process_image(image_data)
        except Exception as e:
            logger.error(f"Error processing image: {str(e)}")
            return jsonify({"error": f"Invalid image data: {str(e)}"}), 400
        
        # Find face locations in the image
        face_locations = face_recognition.face_locations(img)
        
        if not face_locations:
            return jsonify({"error": "No faces detected in the image"}), 400
        
        # Get face encodings
        face_encodings = face_recognition.face_encodings(img, face_locations)
        
        if not face_encodings:
            return jsonify({"error": "Failed to encode faces"}), 400
        
        # Load mappings
        mappings = load_mappings()
        
        if not mappings:
            return jsonify({"matches": [], "message": "No stored faces to match against"}), 200
        
        # Match against stored encodings
        matches = []
        
        for report_id, mapping in mappings.items():
            encoding_file = mapping.get('encoding_file')
            
            if not encoding_file or not os.path.exists(encoding_file):
                continue
                
            stored_encoding = np.load(encoding_file)
            
            # Compare faces
            results = face_recognition.compare_faces(
                [stored_encoding], 
                face_encodings[0], 
                tolerance=threshold
            )
            
            if results[0]:
                # Calculate face distance (lower is more similar)
                face_distance = face_recognition.face_distance(
                    [stored_encoding], 
                    face_encodings[0]
                )[0]
                
                # Convert distance to confidence score (1 - distance)
                confidence = float(1 - face_distance)
                
                matches.append({
                    "report_id": report_id,
                    "confidence": confidence,
                    "metadata": mapping.get('metadata', {})
                })
        
        # Sort matches by confidence (highest first)
        matches.sort(key=lambda x: x["confidence"], reverse=True)
        
        return jsonify({
            "matches": matches,
            "match_count": len(matches)
        })
        
    except Exception as e:
        logger.error(f"Error in match_face: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/list', methods=['GET'])
def list_encodings():
    """List all stored face encodings"""
    try:
        mappings = load_mappings()
        
        # Filter out sensitive data
        result = {}
        for report_id, mapping in mappings.items():
            result[report_id] = {
                "metadata": mapping.get('metadata', {}),
                "timestamp": mapping.get('timestamp')
            }
        
        return jsonify({
            "encodings": result,
            "count": len(result)
        })
        
    except Exception as e:
        logger.error(f"Error in list_encodings: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/delete/<report_id>', methods=['DELETE'])
def delete_encoding(report_id):
    """Delete a stored face encoding"""
    try:
        mappings = load_mappings()
        
        if report_id not in mappings:
            return jsonify({"error": "Report ID not found"}), 404
        
        # Delete the encoding file
        encoding_file = mappings[report_id].get('encoding_file')
        if encoding_file and os.path.exists(encoding_file):
            os.remove(encoding_file)
        
        # Remove from mappings
        del mappings[report_id]
        save_mappings(mappings)
        
        return jsonify({
            "success": True,
            "report_id": report_id
        })
        
    except Exception as e:
        logger.error(f"Error in delete_encoding: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
