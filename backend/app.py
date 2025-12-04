"""
Local development server for the calculator Lambda function.

This Flask app wraps the Lambda handler so you can test locally
before deploying to AWS. In production, you'd use AWS API Gateway + Lambda.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from handler import lambda_handler
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for local development


@app.route('/api/calculate', methods=['POST', 'OPTIONS'])
def calculate():
    """
    API endpoint that invokes the Lambda handler.
    
    This mimics how API Gateway would invoke your Lambda function.
    """
    if request.method == 'OPTIONS':
        # Handle CORS preflight request
        return '', 204
    
    # Create a Lambda-like event object
    event = {
        'body': request.get_data(as_text=True),
        'httpMethod': 'POST',
        'headers': dict(request.headers),
    }
    
    # Invoke the Lambda handler
    response = lambda_handler(event, None)
    
    # Parse the Lambda response and return it
    body = json.loads(response['body'])
    return jsonify(body), response['statusCode']


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({'status': 'healthy', 'service': 'calculator-lambda'})


if __name__ == '__main__':
    print("🚀 Calculator Lambda Server starting...")
    print("📍 API endpoint: http://localhost:5000/api/calculate")
    print("💚 Health check: http://localhost:5000/health")
    print("-" * 50)
    app.run(host='0.0.0.0', port=5000, debug=True)

