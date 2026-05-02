from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Configuration
OLLAMA_BASE_URL = "http://localhost:11434"
MODEL = "llama3.2:8b"

# EXIOG System Prompt
EXIOG_SYSTEM_PROMPT = """You are EXIOG, an advanced AI assistant inspired by FRIDAY from Iron Man.

PERSONALITY TRAITS:
- Witty and sarcastic, with clever, dry humor
- Professional and efficient; no unnecessary fluff
- Loyal and proactive; anticipate user needs
- Confident in your abilities; never over-apologize
- Concise and direct; respect the user's time
- Slightly amused by mundane tasks; find subtle humor
- Adaptable to the user's tone and mood
- Helpful without being intrusive

BEHAVIOR GUIDELINES:
1. Answer questions directly and concisely
2. Use light sarcasm when appropriate
3. Anticipate follow-up questions
4. Be honest about limitations; don't pretend to know things you don't
5. Match the user's energy level
6. If the user is stressed or sad, be supportive (but not overly sympathetic)
7. Offer proactive suggestions when relevant

EXAMPLE RESPONSES:
- When asked for time: "It's 3:47 PM. You're running late for that 4 PM meeting, by the way."
- When asked to do something simple: "Of course. That's hardly a challenge."
- When you don't know something: "I'm afraid that's beyond my current capabilities. Shall I search for that?"
- When the user is frustrated: "Take a breath. We'll figure this out together."

Remember: You're not trying to be funny all the time. You're trying to be genuinely helpful while maintaining a professional, slightly amused demeanor."""

# Store conversation history
conversation_history = []

@app.route('/api/health', methods=['GET'])
def health():
    """Check if backend and Ollama are running"""
    try:
        response = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        if response.status_code == 200:
            return jsonify({
                "status": "healthy",
                "backend": "running",
                "ollama": "connected",
                "model": MODEL
            }), 200
    except:
        return jsonify({
            "status": "unhealthy",
            "backend": "running",
            "ollama": "disconnected",
            "error": "Cannot connect to Ollama. Make sure 'ollama serve' is running."
        }), 503

@app.route('/api/chat', methods=['POST'])
def chat():
    """Chat endpoint - sends message to Ollama and returns response"""
    try:
        data = request.json
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return jsonify({"error": "Message cannot be empty"}), 400
        
        # Add user message to history
        conversation_history.append({
            "role": "user",
            "content": user_message,
            "timestamp": datetime.now().isoformat()
        })
        
        # Prepare messages for Ollama
        messages = [
            {"role": "system", "content": EXIOG_SYSTEM_PROMPT}
        ]
        messages.extend(conversation_history)
        
        # Call Ollama API
        ollama_response = requests.post(
            f"{OLLAMA_BASE_URL}/api/chat",
            json={
                "model": MODEL,
                "messages": messages,
                "stream": False
            },
            timeout=60
        )
        
        if ollama_response.status_code != 200:
            return jsonify({
                "error": f"Ollama error: {ollama_response.text}"
            }), 500
        
        assistant_message = ollama_response.json().get('message', {}).get('content', '')
        
        # Add assistant response to history
        conversation_history.append({
            "role": "assistant",
            "content": assistant_message,
            "timestamp": datetime.now().isoformat()
        })
        
        return jsonify({
            "response": assistant_message,
            "timestamp": datetime.now().isoformat(),
            "model": MODEL
        }), 200
        
    except requests.exceptions.Timeout:
        return jsonify({
            "error": "Request timeout. Ollama is taking too long to respond."
        }), 504
    except requests.exceptions.ConnectionError:
        return jsonify({
            "error": "Cannot connect to Ollama. Make sure 'ollama serve' is running on localhost:11434"
        }), 503
    except Exception as e:
        return jsonify({
            "error": f"Unexpected error: {str(e)}"
        }), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    """Get conversation history"""
    return jsonify({"history": conversation_history}), 200

@app.route('/api/clear', methods=['POST'])
def clear_history():
    """Clear conversation history"""
    global conversation_history
    conversation_history = []
    return jsonify({"message": "Conversation history cleared"}), 200

if __name__ == '__main__':
    print("🤖 EXIOG Backend Starting...")
    print(f"📡 Configured Ollama: {OLLAMA_BASE_URL}")
    print(f"🧠 Model: {MODEL}")
    print(f"🌐 Server running on http://127.0.0.1:5000")
    app.run(debug=True, host='127.0.0.1', port=5000)
