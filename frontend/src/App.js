import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, listening, thinking, speaking
  const [backendHealth, setBackendHealth] = useState('connecting');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const API_BASE_URL = 'http://localhost:5000';

  // Check backend health on mount
  useEffect(() => {
    checkHealth();
    const healthInterval = setInterval(checkHealth, 10000);
    return () => clearInterval(healthInterval);
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`);
      if (response.ok) {
        setBackendHealth('connected');
      } else {
        setBackendHealth('error');
      }
    } catch (error) {
      setBackendHealth('error');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim() || loading) return;

    const userMessage = inputValue.trim();
    setInputValue('');

    // Add user message to chat
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    }]);

    setLoading(true);
    setStatus('thinking');

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Add EXIOG response
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      }]);

      setStatus('idle');
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Error: ${error.message}. Make sure the backend is running on http://localhost:5000 and Ollama is running on http://localhost:11434`,
        timestamp: new Date(),
        isError: true
      }]);
      setStatus('idle');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/clear`, { method: 'POST' });
      setMessages([]);
      setStatus('idle');
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  };

  const getStatusLabel = () => {
    switch(status) {
      case 'listening': return 'Listening...';
      case 'thinking': return 'Processing...';
      case 'speaking': return 'Responding...';
      default: return 'Ready';
    }
  };

  const getStatusColor = () => {
    switch(status) {
      case 'listening': return '#FFD700';
      case 'thinking': return '#00D9FF';
      case 'speaking': return '#00FF00';
      default: return '#808080';
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="avatar-container">
            <div className="avatar">
              <div className="arc-reactor">
                <div className="arc-reactor-inner" style={{
                  boxShadow: `0 0 30px ${getStatusColor()}`
                }}></div>
              </div>
            </div>
            <div className="status-indicator" style={{
              backgroundColor: getStatusColor(),
              boxShadow: `0 0 10px ${getStatusColor()}`
            }}></div>
          </div>
          
          <div className="header-info">
            <h1>EXIOG</h1>
            <p className="status-text">{getStatusLabel()}</p>
            <p className={`health-status ${backendHealth}`}>
              {backendHealth === 'connected' ? '✓ System Online' : '✗ System Offline'}
            </p>
          </div>
        </div>
      </header>

      <main className="chat-container">
        <div className="messages">
          {messages.length === 0 ? (
            <div className="welcome-message">
              <h2>Welcome to EXIOG</h2>
              <p>Your personal AI assistant with Iron Man flair.</p>
              <p>Start typing to begin...</p>
            </div>
          ) : (
            messages.map(message => (
              <div key={message.id} className={`message-wrapper ${message.role}`}>
                <div className={`message ${message.role} ${message.isError ? 'error' : ''}`}>
                  <div className="message-content">{message.content}</div>
                  <div className="message-time">
                    {message.timestamp.toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
          
          {loading && (
            <div className="message-wrapper assistant">
              <div className="message assistant loading">
                <div className="loading-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="footer">
        <form onSubmit={sendMessage} className="input-form">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message here..."
            disabled={loading}
            autoFocus
          />
          <button type="submit" disabled={loading || !inputValue.trim()}>
            {loading ? '...' : '→'}
          </button>
        </form>
        
        <button className="clear-btn" onClick={clearChat} disabled={messages.length === 0}>
          Clear Chat
        </button>
      </footer>
    </div>
  );
}

export default App;
