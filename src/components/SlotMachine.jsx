import { useState, useEffect } from 'react';
import './SlotMachine.css';

const SYMBOLS = ['🍒', '🍋', '🍊', '🔔', '💎', '7️⃣', '⭐'];

const PAYOUTS = {
  '🍒': { multiplier: 2, label: 'Cherry Triple' },
  '🍋': { multiplier: 3, label: 'Lemon Triple' },
  '🍊': { multiplier: 4, label: 'Orange Triple' },
  '🔔': { multiplier: 5, label: 'Bell Triple' },
  '💎': { multiplier: 10, label: 'Diamond Triple' },
  '7️⃣': { multiplier: 20, label: 'Lucky Seven' },
  '⭐': { multiplier: 50, label: 'JACKPOT!' }
};

const BET_AMOUNTS = [0.25, 0.5, 0.75, 1.0];

function SlotMachine({ playerData, onBack, onUpdateBalance, onViewLeaderboard }) {
  const [selectedBet, setSelectedBet] = useState(0.25);
  const [reels, setReels] = useState(['🍒', '🍋', '🍊']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastWin, setLastWin] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [currentBalance, setCurrentBalance] = useState(playerData.balance);

  // Update local balance when playerData changes
  useEffect(() => {
    setCurrentBalance(playerData.balance);
  }, [playerData.balance]);

  const getRandomSymbol = (betAmount) => {
    // Higher bets = better odds for rare symbols
    const betMultiplier = betAmount / 0.25;
    const weights = {
      '🍒': 30,
      '🍋': 25,
      '🍊': 20,
      '🔔': 15,
      '💎': 7 * betMultiplier,
      '7️⃣': 2 * betMultiplier,
      '⭐': 1 * betMultiplier
    };

    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;

    for (const [symbol, weight] of Object.entries(weights)) {
      random -= weight;
      if (random <= 0) return symbol;
    }

    return '🍒';
  };

  const spin = async () => {
    if (isSpinning || currentBalance < selectedBet) return;

    setIsSpinning(true);
    setShowResultModal(false);
    setLastWin(null);
    setResultData(null);

    // Deduct bet immediately from local state
    const newBalance = currentBalance - selectedBet;
    setCurrentBalance(newBalance);
    await onUpdateBalance(newBalance, false, selectedBet);

    // Spin animation
    const spinDuration = 2000;
    const spinInterval = 100;
    const spins = spinDuration / spinInterval;

    for (let i = 0; i < spins; i++) {
      await new Promise(resolve => setTimeout(resolve, spinInterval));
      setReels([
        getRandomSymbol(selectedBet),
        getRandomSymbol(selectedBet),
        getRandomSymbol(selectedBet)
      ]);
    }

    // Final result
    const finalReels = [
      getRandomSymbol(selectedBet),
      getRandomSymbol(selectedBet),
      getRandomSymbol(selectedBet)
    ];
    
    setReels(finalReels);
    setIsSpinning(false);

    // Wait a moment to show final reels before modal
    await new Promise(resolve => setTimeout(resolve, 500));

    // Check for win
    if (finalReels[0] === finalReels[1] && finalReels[1] === finalReels[2]) {
      const symbol = finalReels[0];
      const payout = PAYOUTS[symbol];
      const winAmount = selectedBet * payout.multiplier;
      const finalBalance = newBalance + winAmount;
      
      setLastWin({
        symbol,
        amount: winAmount,
        label: payout.label
      });

      const winData = {
        isWin: true,
        symbol,
        amount: winAmount,
        label: payout.label,
        finalReels,
        newBalance: finalBalance
      };
      
      setResultData(winData);
      setCurrentBalance(finalBalance);
      await onUpdateBalance(finalBalance, true, winAmount);
    } else {
      // Loss result
      const lossData = {
        isWin: false,
        finalReels,
        betAmount: selectedBet,
        newBalance: newBalance
      };
      
      setResultData(lossData);
    }

    // Force a small delay to ensure state updates
    await new Promise(resolve => setTimeout(resolve, 100));
    setShowResultModal(true);
  };

  const closeResultModal = () => {
    setShowResultModal(false);
    setResultData(null);
  };

  return (
    <div className="slot-machine-container">
      <div className="slot-machine-bg"></div>
      
      <div className="slot-header">
        <button onClick={onBack} className="back-button">← Back</button>
        <div className="balance-display">
          <span className="balance-label">Balance:</span>
          <span className="balance-value">${currentBalance.toFixed(2)}</span>
        </div>
        <button onClick={onViewLeaderboard} className="leaderboard-button-small">🏆</button>
      </div>

      {/* Result Modal */}
      {showResultModal && resultData && (
        <div className="result-modal-overlay" onClick={closeResultModal}>
          <div className="result-modal" onClick={(e) => e.stopPropagation()}>
            {resultData.isWin ? (
              <>
                <div className="modal-icon win-icon-large">🎉</div>
                <h2 className="modal-title win-title">YOU WON!</h2>
                <div className="modal-symbols">{resultData.symbol}{resultData.symbol}{resultData.symbol}</div>
                <div className="modal-label">{resultData.label}</div>
                <div className="modal-amount win-amount-large">+${resultData.amount.toFixed(2)}</div>
                <div className="modal-balance">New Balance: ${resultData.newBalance.toFixed(2)}</div>
              </>
            ) : (
              <>
                <div className="modal-icon lose-icon">😔</div>
                <h2 className="modal-title lose-title">Better Luck Next Time!</h2>
                <div className="modal-symbols">{resultData.finalReels[0]} {resultData.finalReels[1]} {resultData.finalReels[2]}</div>
                <div className="modal-label">No Match</div>
                <div className="modal-amount lose-amount">-${resultData.betAmount.toFixed(2)}</div>
                <div className="modal-balance">Balance: ${resultData.newBalance.toFixed(2)}</div>
              </>
            )}
            <button className="modal-close-button" onClick={closeResultModal}>
              Continue Playing
            </button>
          </div>
        </div>
      )}

      <div className="slot-machine">
        <div className="machine-top">
          <div className="machine-sign">🎰 BIRTHDAY SLOTS 🎰</div>
        </div>

        <div className="payout-table">
          <div className="payout-title">🏆 Payouts 🏆</div>
          <div className="payout-grid">
            {Object.entries(PAYOUTS).map(([symbol, data]) => (
              <div key={symbol} className="payout-item">
                <span className="payout-symbols">{symbol}{symbol}{symbol}</span>
                <span className="payout-multiplier">{data.multiplier}x</span>
              </div>
            ))}
          </div>
        </div>

        <div className="reels-container">
          <div className={`reel ${isSpinning ? 'spinning' : ''}`}>
            <div className="reel-symbol">{reels[0]}</div>
          </div>
          <div className={`reel ${isSpinning ? 'spinning' : ''}`}>
            <div className="reel-symbol">{reels[1]}</div>
          </div>
          <div className={`reel ${isSpinning ? 'spinning' : ''}`}>
            <div className="reel-symbol">{reels[2]}</div>
          </div>
        </div>

        <div className="bet-selector">
          <div className="bet-label">Select Your Bet</div>
          <div className="bet-buttons">
            {BET_AMOUNTS.map(amount => (
              <button
                key={amount}
                onClick={() => setSelectedBet(amount)}
                className={`bet-button ${selectedBet === amount ? 'selected' : ''} ${currentBalance < amount ? 'disabled' : ''}`}
                disabled={currentBalance < amount}
              >
                ${amount.toFixed(2)}
              </button>
            ))}
          </div>
          <div className="bet-info">
            💡 Higher bets = Better odds for rare symbols!
          </div>
        </div>

        <button
          onClick={spin}
          disabled={isSpinning || currentBalance < selectedBet}
          className={`spin-button ${isSpinning ? 'spinning-active' : ''}`}
        >
          {isSpinning ? 'SPINNING...' : 'SPIN'}
        </button>

        {currentBalance < selectedBet && !isSpinning && (
          <div className="insufficient-funds">
            <p>💸 Insufficient funds! Head to the bar to add more slot dollars.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SlotMachine;