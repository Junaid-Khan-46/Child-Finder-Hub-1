# Face Recognition Service API Documentation

## Overview
This service provides face recognition capabilities for the Child Finder application. It uses a simplified image comparison algorithm for demonstration purposes.

## Base URL
```
http://localhost:5000
```

## Endpoints

### Health Check
**GET** `/health`

Returns the health status of the service.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-06-11T07:00:00.000Z"
}
```

### Encode Face
**POST** `/encode`

Store a face image for later matching.

**Request Body:**
```json
{
  "report_id": "unique_report_id",
  "image_data": "base64_encoded_image_or_file_path",
  "metadata": {
    "child_name": "John Doe",
    "age": 8,
    "location": "New York"
  }
}
```

**Response:**
```json
{
  "success": true,
  "report_id": "unique_report_id",
  "message": "Face encoded successfully"
}
```

### Match Face
**POST** `/match`

Match a face against stored images.

**Request Body:**
```json
{
  "image_data": "base64_encoded_image_or_file_path"
}
```

**Response:**
```json
{
  "matches": [
    {
      "report_id": "unique_report_id",
      "confidence": 1.0,
      "metadata": {
        "child_name": "John Doe",
        "age": 8,
        "location": "New York"
      }
    }
  ],
  "match_count": 1
}
```

### List Encodings
**GET** `/list`

List all stored face encodings.

**Response:**
```json
{
  "encodings": {
    "report_id_1": {
      "metadata": {
        "child_name": "John Doe",
        "age": 8
      },
      "timestamp": "2025-06-11T07:00:00.000Z"
    }
  },
  "count": 1
}
```

### Delete Encoding
**DELETE** `/delete/<report_id>`

Delete a stored face encoding.

**Response:**
```json
{
  "success": true,
  "report_id": "unique_report_id"
}
```

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:
- `400`: Bad Request (missing required fields, invalid image data)
- `404`: Not Found (report ID not found)
- `500`: Internal Server Error

## Image Data Format

The `image_data` field accepts:
1. Base64 encoded image with data URI format: `data:image/jpeg;base64,/9j/4AAQ...`
2. File path to an existing image file
3. Binary image data

Supported image formats: JPEG, PNG, GIF, BMP, TIFF

