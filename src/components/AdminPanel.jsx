import { useState, useEffect } from 'react';
import { ref, onValue, update, get } from 'firebase/database';
import './AdminPanel.css';

function AdminPanel({ database }) {
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [addAmount, setAddAmount] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState('players'); // players or leaderboard

  useEffect(() => {
    const playersRef = ref(database, 'players');
    onValue(playersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const playersArray = Object.values(data).sort((a, b) => b.lastPlayed - a.lastPlayed);
        setPlayers(playersArray);
      }
    });
  }, [database]);

  const addMoney = async () => {
    if (!selectedPlayer || !addAmount) return;
    
    const amount = parseFloat(addAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const playerRef = ref(database, `players/${selectedPlayer.name}`);
    const snapshot = await get(playerRef);
    const currentData = snapshot.val();

    await update(playerRef, {
      balance: (currentData.balance || 0) + amount,
      status: 'active',
      lastPlayed: Date.now()
    });

    setAddAmount('');
    alert(`Added $${amount.toFixed(2)} to ${selectedPlayer.name}'s account`);
  };

  const deactivatePlayer = async (player) => {
    if (!confirm(`Deactivate ${player.name}?`)) return;
    
    const playerRef = ref(database, `players/${player.name}`);
    await update(playerRef, {
      status: 'waiting',
      balance: 0
    });
  };

  const filteredPlayers = players.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const leaderboard = [...players]
    .filter(p => p.status === 'cashed_out' && p.balance > 0)
    .sort((a, b) => b.balance - a.balance);

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h1>🎰 Casino Admin Panel</h1>
        <div className="admin-tabs">
          <button 
            onClick={() => setView('players')}
            className={`tab ${view === 'players' ? 'active' : ''}`}
          >
            Players ({players.length})
          </button>
          <button 
            onClick={() => setView('leaderboard')}
            className={`tab ${view === 'leaderboard' ? 'active' : ''}`}
          >
            Leaderboard ({leaderboard.length})
          </button>
        </div>
      </div>

      {view === 'players' && (
        <>
          <div className="admin-controls">
            <input
              type="text"
              placeholder="Search players..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          {selectedPlayer && (
            <div className="add-money-panel">
              <h3>Add Money to {selectedPlayer.name}</h3>
              <div className="add-money-form">
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  placeholder="Amount"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  className="amount-input"
                />
                <button onClick={addMoney} className="add-button">
                  Add Money
                </button>
                <button onClick={() => setSelectedPlayer(null)} className="cancel-button">
                  Cancel
                </button>
              </div>
              <div className="quick-amounts">
                {[5, 10, 20, 50].map(amt => (
                  <button
                    key={amt}
                    onClick={() => setAddAmount(amt.toString())}
                    className="quick-amount-btn"
                  >
                    ${amt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="players-grid">
            {filteredPlayers.map(player => (
              <div key={player.name} className={`player-card ${player.status}`}>
                <div className="player-card-header">
                  <h3>{player.name}</h3>
                  <span className={`status-badge ${player.status}`}>
                    {player.status}
                  </span>
                </div>
                
                <div className="player-stats">
                  <div className="stat">
                    <span className="stat-label">Balance:</span>
                    <span className="stat-value">${player.balance.toFixed(2)}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Games:</span>
                    <span className="stat-value">{player.gamesPlayed || 0}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Won:</span>
                    <span className="stat-value green">${(player.totalWon || 0).toFixed(2)}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Lost:</span>
                    <span className="stat-value red">${(player.totalLost || 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="player-actions">
                  <button
                    onClick={() => setSelectedPlayer(player)}
                    className="action-btn primary"
                  >
                    💰 Add Money
                  </button>
                  {player.status === 'active' && (
                    <button
                      onClick={() => deactivatePlayer(player)}
                      className="action-btn danger"
                    >
                      ❌ Deactivate
                    </button>
                  )}
                </div>

                <div className="player-time">
                  Last active: {new Date(player.lastPlayed).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {view === 'leaderboard' && (
        <div className="admin-leaderboard">
          <h2>🏆 Top Players (Cashed Out)</h2>
          <div className="leaderboard-list">
            {leaderboard.length === 0 ? (
              <div className="no-data">No players have cashed out yet</div>
            ) : (
              leaderboard.map((player, index) => (
                <div key={player.name} className={`leaderboard-item rank-${index + 1}`}>
                  <div className="rank">
                    {index === 0 && '🥇'}
                    {index === 1 && '🥈'}
                    {index === 2 && '🥉'}
                    {index > 2 && `#${index + 1}`}
                  </div>
                  <div className="player-info">
                    <div className="player-name">{player.name}</div>
                    <div className="player-details">
                      {player.gamesPlayed} games | Won: ${(player.totalWon || 0).toFixed(2)}
                    </div>
                  </div>
                  <div className="player-balance">
                    ${player.balance.toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;