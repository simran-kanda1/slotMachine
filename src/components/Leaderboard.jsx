import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import './Leaderboard.css';

function Leaderboard({ database, onBack }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const playersRef = ref(database, 'players');
    onValue(playersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const players = Object.values(data)
          .filter(p => p.status === 'cashed_out' && p.balance > 0)
          .sort((a, b) => b.balance - a.balance);
        setLeaderboard(players);
      }
      setLoading(false);
    });
  }, [database]);

  return (
    <div className="leaderboard-screen">
      <div className="leaderboard-bg">
        <div className="trophy-float trophy-1">🏆</div>
        <div className="trophy-float trophy-2">💰</div>
        <div className="trophy-float trophy-3">⭐</div>
      </div>

      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <button onClick={onBack} className="back-btn">← Back</button>
          <h1 className="leaderboard-title">
            <span className="title-icon">🏆</span>
            Leaderboard
          </h1>
        </div>

        {loading ? (
          <div className="loading">Loading leaderboard...</div>
        ) : leaderboard.length === 0 ? (
          <div className="empty-leaderboard">
            <div className="empty-icon">🎰</div>
            <h2>No Winners Yet!</h2>
            <p>Be the first to cash out and claim your spot!</p>
          </div>
        ) : (
          <div className="leaderboard-content">
            {leaderboard.slice(0, 3).map((player, index) => (
              <div key={player.name} className={`podium-card position-${index + 1}`}>
                <div className="podium-rank">
                  {index === 0 && <span className="medal gold">🥇</span>}
                  {index === 1 && <span className="medal silver">🥈</span>}
                  {index === 2 && <span className="medal bronze">🥉</span>}
                </div>
                <div className="podium-name">{player.name}</div>
                <div className="podium-balance">${player.balance.toFixed(2)}</div>
                <div className="podium-stats">
                  <span>{player.gamesPlayed} games</span>
                  <span>Won: ${(player.totalWon || 0).toFixed(2)}</span>
                </div>
              </div>
            ))}

            {leaderboard.length > 3 && (
              <div className="rest-of-leaderboard">
                {leaderboard.slice(3).map((player, index) => (
                  <div key={player.name} className="leaderboard-row">
                    <div className="row-rank">#{index + 4}</div>
                    <div className="row-info">
                      <div className="row-name">{player.name}</div>
                      <div className="row-stats">
                        {player.gamesPlayed} games • Won: ${(player.totalWon || 0).toFixed(2)}
                      </div>
                    </div>
                    <div className="row-balance">${player.balance.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="leaderboard-footer">
          <p>🎉 Good luck and have fun! 🎉</p>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;