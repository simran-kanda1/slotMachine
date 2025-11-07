import { useState } from 'react';
import './WelcomeScreen.css';

function WelcomeScreen({ onLogin }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    
    if (!trimmedName) {
      setError('Please enter your name');
      return;
    }
    
    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }
    
    onLogin(trimmedName);
  };

  return (
    <div className="welcome-screen">
      <div className="welcome-neon-bg">
        <div className="neon-circle neon-circle-1"></div>
        <div className="neon-circle neon-circle-2"></div>
        <div className="neon-circle neon-circle-3"></div>
      </div>
      
      <div className="welcome-content">
        <div className="slot-icons-header">
          <span className="icon-spin">🎰</span>
          <span className="icon-spin delay-1">💎</span>
          <span className="icon-spin delay-2">🎰</span>
        </div>
        
        <h1 className="welcome-title">
          <span className="neon-text">WELCOME TO</span>
        </h1>
        <h2 className="party-title">
          <span className="name-highlight">Simran's 21st</span>
          <span className="and-text">&</span>
          <span className="name-highlight">Sianna's 16th</span>
        </h2>
        <h3 className="casino-subtitle">🎉 Birthday Casino 🎉</h3>
        
        <form onSubmit={handleSubmit} className="welcome-form">
          <div className="input-group">
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Enter your name"
              className="name-input"
              autoComplete="off"
            />
            {error && <div className="error-message">{error}</div>}
          </div>
          
          <button type="submit" className="enter-button">
            <span className="button-text">ENTER CASINO</span>
            <span className="button-icon">→</span>
          </button>
        </form>
        
        <div className="welcome-footer">
          <p className="info-text">
            💰 Start with $0 - Visit the bar to trade cash for slot dollars!
          </p>
        </div>
      </div>
    </div>
  );
}

export default WelcomeScreen;