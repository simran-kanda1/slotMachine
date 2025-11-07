import './PlayerDashboard.css';

function PlayerDashboard({ playerData, onPlayGame, onViewLeaderboard, onCashOut }) {
  const canPlay = playerData.balance > 0 && playerData.status === 'active';
  const isWaiting = playerData.status === 'waiting';

  return (
    <div className="player-dashboard">
      <div className="dashboard-bg">
        <div className="floating-chip chip-1">💰</div>
        <div className="floating-chip chip-2">💎</div>
        <div className="floating-chip chip-3">🎰</div>
      </div>

      <div className="dashboard-header">
        <h1 className="player-name">Welcome, {playerData.name}! 🎊</h1>
      </div>

      <div className="balance-card">
        <div className="balance-label">Your Balance</div>
        <div className="balance-amount">
          <span className="currency">$</span>
          <span className="amount">{playerData.balance.toFixed(2)}</span>
        </div>
        <div className="balance-subtext">Slot Dollars</div>
      </div>

      {isWaiting && (
        <div className="status-card waiting">
          <div className="status-icon">🍸</div>
          <h2>Head to the Bar!</h2>
          <p>Trade your cash for slot dollars to start playing</p>
        </div>
      )}

      {canPlay && (
        <div className="action-buttons">
          <button onClick={onPlayGame} className="play-button">
            <span className="button-icon">🎰</span>
            <span className="button-text">PLAY SLOTS</span>
          </button>
          
          <button onClick={onCashOut} className="cashout-button">
            <span className="button-icon">💵</span>
            <span className="button-text">CASH OUT</span>
          </button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🎮</div>
          <div className="stat-value">{playerData.gamesPlayed || 0}</div>
          <div className="stat-label">Games Played</div>
        </div>
        
        <div className="stat-card win">
          <div className="stat-icon">📈</div>
          <div className="stat-value">${(playerData.totalWon || 0).toFixed(2)}</div>
          <div className="stat-label">Total Won</div>
        </div>
        
        <div className="stat-card loss">
          <div className="stat-icon">📉</div>
          <div className="stat-value">${(playerData.totalLost || 0).toFixed(2)}</div>
          <div className="stat-label">Total Lost</div>
        </div>
      </div>

      <button onClick={onViewLeaderboard} className="leaderboard-link">
        <span>🏆 View Leaderboard</span>
      </button>
    </div>
  );
}

export default PlayerDashboard;