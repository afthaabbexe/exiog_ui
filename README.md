# EXIOG UI - Iron Man FRIDAY Aesthetic

A futuristic chat interface for EXIOG, inspired by FRIDAY from Iron Man.

## Features

✨ **UI Features:**
- Arc Reactor Avatar with glowing status indicators
- Animated cyan/blue neon waveforms
- Smooth chat bubble animations
- Dark Iron Man theme
- Real-time chat with timestamps
- Status indicators (Listening → Thinking → Speaking)

🤖 **Backend Features:**
- Python Flask API
- Connected to Ollama llama3.2:8b
- EXIOG personality system prompt integrated
- Chat history management
- CORS enabled for frontend

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Ollama running locally

### 1. Start Ollama

```bash
ollama serve
```

### 2. Start Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
python app.py
```

Backend will run on `http://localhost:5000`

### 3. Start Frontend

```bash
cd frontend
npm install
npm start
```

Frontend will open at `http://localhost:3000`

## Architecture

```
React Frontend (Port 3000)
    ↓
Flask Backend (Port 5000)
    ↓
Ollama API (Port 11434)
    ↓
llama3.2:8b Model
```

## Folder Structure

```
exiog_ui/
├── backend/           # Python Flask API
│   ├── app.py        # Main Flask application
│   ├── requirements.txt
│   └── venv/         # Virtual environment (auto-created)
├── frontend/          # React UI
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── public/
│   │   └── index.html
│   └── package.json
└── README.md
```

## Testing

Once everything is running:

1. Open `http://localhost:3000` in your browser
2. Type a message (e.g., "Hello EXIOG")
3. Press Enter
4. Watch EXIOG respond with her witty personality!

## Troubleshooting

### Port Already in Use

If you get "Address already in use" error:

```bash
# Windows: Find process on port 11434
netstat -ano | findstr :11434
# Kill the process
taskkill /PID <PID> /F
```

### Backend Won't Connect

Make sure Ollama is running and accessible at `http://localhost:11434`

### Frontend Won't Start

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

## License

MIT
