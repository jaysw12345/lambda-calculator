"""
AWS Lambda handler for calculator operations.

This module contains the Lambda function that performs basic arithmetic operations.
In production, this would be deployed to AWS Lambda. For local development,
we wrap it with Flask in app.py.
"""

import json
from typing import Any


def lambda_handler(event: dict, context: Any) -> dict:
    """
    AWS Lambda handler function for calculator operations.
    
    Args:
        event: The Lambda event containing the calculation request.
               Expected body format: {"operand1": float, "operand2": float, "operator": str}
        context: The Lambda context (not used in this function).
    
    Returns:
        A dict with statusCode, headers, and body containing the result or error.
    """
    # Parse the request body
    try:
        if isinstance(event.get('body'), str):
            body = json.loads(event['body'])
        else:
            body = event.get('body', event)
    except json.JSONDecodeError:
        return create_response(400, {'error': 'Invalid JSON'})
    
    # Extract operands and operator
    operand1 = body.get('operand1')
    operand2 = body.get('operand2')
    operator = body.get('operator')
    
    # Validate inputs
    if operand1 is None or operand2 is None or operator is None:
        return create_response(400, {'error': 'Missing parameters'})
    
    try:
        operand1 = float(operand1)
        operand2 = float(operand2)
    except (ValueError, TypeError):
        return create_response(400, {'error': 'Invalid operands'})
    
    # Perform calculation
    result = calculate(operand1, operand2, operator)
    
    if result is None:
        return create_response(400, {'error': 'Division by zero'})
    
    if isinstance(result, str):
        return create_response(400, {'error': result})
    
    return create_response(200, {'result': result})


def calculate(operand1: float, operand2: float, operator: str) -> float | str | None:
    """
    Perform a basic arithmetic calculation.
    
    Args:
        operand1: The first number.
        operand2: The second number.
        operator: The operation to perform (+, -, *, /).
    
    Returns:
        The result of the calculation, an error string, or None for division by zero.
    """
    operations = {
        '+': lambda a, b: a + b,
        '-': lambda a, b: a - b,
        '*': lambda a, b: a * b,
        '/': lambda a, b: None if b == 0 else a / b,
    }
    
    if operator not in operations:
        return f'Unknown operator: {operator}'
    
    result = operations[operator](operand1, operand2)
    
    # Round to avoid floating point precision issues
    if result is not None and isinstance(result, float):
        # Check if result is effectively an integer
        if result == int(result):
            return int(result)
        # Round to 10 decimal places to avoid floating point errors
        return round(result, 10)
    
    return result


def create_response(status_code: int, body: dict) -> dict:
    """
    Create a Lambda-style HTTP response.
    
    Args:
        status_code: The HTTP status code.
        body: The response body as a dictionary.
    
    Returns:
        A properly formatted Lambda response dictionary.
    """
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
        },
        'body': json.dumps(body)
    }

