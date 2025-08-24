import os
import json
import hashlib
import base64
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import io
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

# Directory to store face data
FACES_DIR = 'face_data'
if not os.path.exists(FACES_DIR):
    os.makedirs(FACES_DIR)

# File to store mappings between face hashes and report IDs
MAPPINGS_FILE = os.path.join(FACES_DIR, 'mappings.json')
if not os.path.exists(MAPPINGS_FILE):
    with open(MAPPINGS_FILE, 'w') as f:
        json.dump({}, f)

def load_mappings():
    """Load the mappings between face hashes and report IDs"""
    try:
        with open(MAPPINGS_FILE, 'r') as f:
            return json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        return {}

def save_mappings(mappings):
    """Save the mappings between face hashes and report IDs"""
    with open(MAPPINGS_FILE, 'w') as f:
        json.dump(mappings, f, indent=2)

def process_image(image_data):
    """Process image data from various formats"""
    try:
        if isinstance(image_data, str) and image_data.startswith('data:image'):
            # Handle base64 encoded image
            header, encoded = image_data.split(",", 1)
            image_data = base64.b64decode(encoded)
            img = Image.open(io.BytesIO(image_data))
            return img
        elif isinstance(image_data, str) and os.path.exists(image_data):
            # Handle file path
            return Image.open(image_data)
        else:
            # Handle binary data
            img = Image.open(io.BytesIO(image_data))
            return img
    except Exception as e:
        logger.error(f"Error processing image: {str(e)}")
        raise

def generate_image_hash(img):
    """Generate a simple hash for image comparison (simplified face recognition)"""
    # Convert to grayscale and resize for consistent comparison
    img_gray = img.convert('L').resize((64, 64))
    
    # Convert to bytes and create hash
    img_bytes = img_gray.tobytes()
    return hashlib.md5(img_bytes).hexdigest()

def compare_images(img1_hash, img2_hash):
    """Simple image comparison based on hash similarity"""
    # For demo purposes, we'll use exact hash matching
    # In a real implementation, this would use more sophisticated comparison
    return img1_hash == img2_hash

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "timestamp": datetime.now().isoformat()})

@app.route('/encode', methods=['POST'])
def encode_face():
    """
    Store a face image for later matching
    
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
        
        # Generate image hash (simplified face encoding)
        img_hash = generate_image_hash(img)
        
        # Save the image
        image_file = os.path.join(FACES_DIR, f"{report_id}.jpg")
        img.save(image_file, 'JPEG')
        
        # Update mappings
        mappings = load_mappings()
        mappings[report_id] = {
            "image_hash": img_hash,
            "image_file": image_file,
            "metadata": metadata,
            "timestamp": datetime.now().isoformat()
        }
        save_mappings(mappings)
        
        logger.info(f"Encoded face for report_id: {report_id}")
        return jsonify({
            "success": True,
            "report_id": report_id,
            "message": "Face encoded successfully"
        })
        
    except Exception as e:
        logger.error(f"Error in encode_face: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route('/match', methods=['POST'])
def match_face():
    """
    Match a face against stored images
    
    Expected JSON payload:
    {
        "image_data": "base64_encoded_image_or_file_path"
    }
    """
    try:
        data = request.json
        image_data = data.get('image_data')
        
        if not image_data:
            return jsonify({"error": "Missing image data"}), 400
        
        # Process the image
        try:
            img = process_image(image_data)
        except Exception as e:
            logger.error(f"Error processing image: {str(e)}")
            return jsonify({"error": f"Invalid image data: {str(e)}"}), 400
        
        # Generate hash for the input image
        input_hash = generate_image_hash(img)
        
        # Load mappings
        mappings = load_mappings()
        
        if not mappings:
            return jsonify({"matches": [], "message": "No stored faces to match against"}), 200
        
        # Match against stored hashes
        matches = []
        
        for report_id, mapping in mappings.items():
            stored_hash = mapping.get('image_hash')
            
            if not stored_hash:
                continue
            
            # Compare hashes (simplified face matching)
            if compare_images(input_hash, stored_hash):
                # For exact matches, confidence is 1.0
                # In a real implementation, this would be a similarity score
                confidence = 1.0
                
                matches.append({
                    "report_id": report_id,
                    "confidence": confidence,
                    "metadata": mapping.get('metadata', {})
                })
        
        # Sort matches by confidence (highest first)
        matches.sort(key=lambda x: x["confidence"], reverse=True)
        
        logger.info(f"Found {len(matches)} matches for input image")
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
        
        # Delete the image file
        image_file = mappings[report_id].get('image_file')
        if image_file and os.path.exists(image_file):
            os.remove(image_file)
        
        # Remove from mappings
        del mappings[report_id]
        save_mappings(mappings)
        
        logger.info(f"Deleted encoding for report_id: {report_id}")
        return jsonify({
            "success": True,
            "report_id": report_id
        })
        
    except Exception as e:
        logger.error(f"Error in delete_encoding: {str(e)}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    logger.info(f"Starting Face Recognition Service on port {port}")
    app.run(host='0.0.0.0', port=port, debug=True)

