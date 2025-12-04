# Lambda Calculator

A full-stack calculator application with a **Next.js** frontend and **Python AWS Lambda** backend.

## Project Structure

```
.
├── frontend/          # Next.js React application
│   ├── src/app/       # App router pages and components
│   └── package.json   # Node.js dependencies
├── backend/           # Python Lambda backend
│   ├── handler.py     # AWS Lambda function
│   ├── app.py         # Local Flask development server
│   ├── requirements.txt
│   └── serverless.yml # AWS deployment config
├── venv/              # Python virtual environment
└── README.md
```

## Getting Started

### 1. Backend Setup (Python)

```bash
# Activate the virtual environment
source venv/bin/activate

# Install Python dependencies
pip install -r backend/requirements.txt

# Start the backend server
python backend/app.py
```

The backend will run at `http://localhost:5000`

### 2. Frontend Setup (Next.js)

```bash
# Install Node.js dependencies
cd frontend
npm install

# Start the development server
npm run dev
```

The frontend will run at `http://localhost:3000`

## How It Works

1. **Frontend (Next.js)**: Renders a calculator UI with clickable buttons
2. **User clicks**: When you perform a calculation, the frontend sends a POST request
3. **Backend (Lambda)**: Receives the operands and operator, performs the math
4. **Response**: Result is returned and displayed on the calculator

## API Endpoint

**POST** `/api/calculate`

Request body:
```json
{
  "operand1": 10,
  "operand2": 5,
  "operator": "+"
}
```

Response:
```json
{
  "result": 15
}
```

Supported operators: `+`, `-`, `*`, `/`

## Deploying to AWS

The `serverless.yml` file is configured for AWS deployment:

```bash
npm install -g serverless
cd backend
serverless deploy
```

