import { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set, update, get } from 'firebase/database';
import WelcomeScreen from './components/WelcomeScreen';
import PlayerDashboard from './components/PlayerDashboard';
import SlotMachine from './components/SlotMachine';
import AdminPanel from './components/AdminPanel';
import Leaderboard from './components/Leaderboard';
import './App.css';

const firebaseConfig = {
  apiKey: "AIzaSyBHA0WJQqA1lfXW4fuRkKmcOldgPVI1CVU",
  authDomain: "slotmachine-41c3f.firebaseapp.com",
  databaseURL: "https://slotmachine-41c3f-default-rtdb.firebaseio.com",
  projectId: "slotmachine-41c3f",
  storageBucket: "slotmachine-41c3f.firebasestorage.app",
  messagingSenderId: "50798999423",
  appId: "1:50798999423:web:56bdf644f9e2ff051a0c4a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

function App() {
  const [currentView, setCurrentView] = useState('welcome'); // welcome, dashboard, game, leaderboard
  const [playerName, setPlayerName] = useState('');
  const [playerData, setPlayerData] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const currentViewRef = useRef('welcome'); // Track current view to prevent stale closures
  
  // Update ref whenever view changes
  useEffect(() => {
    console.log('[View Change] New view:', currentView);
    currentViewRef.current = currentView;
  }, [currentView]);

  useEffect(() => {
    // Check if admin view (you can add a secret URL parameter)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('admin') === 'true') {
      setIsAdmin(true);
      setCurrentView('admin');
    }

    // Load player from localStorage if exists
    const savedPlayer = localStorage.getItem('playerName');
    if (savedPlayer) {
      setPlayerName(savedPlayer);
      loadPlayerData(savedPlayer);
    }
  }, []);

  const loadPlayerData = (name) => {
    console.log('[loadPlayerData] Setting up listener for:', name);
    const playerRef = ref(database, `players/${name}`);
    onValue(playerRef, (snapshot) => {
      const data = snapshot.val();
      console.log('[Firebase onValue] Data received:', data);
      console.log('[Firebase onValue] Current view from ref:', currentViewRef.current);
      if (data) {
        setPlayerData(data);
        // Only auto-navigate to dashboard if we're on welcome screen
        // Use ref to get current value, not stale closure
        if (currentViewRef.current === 'welcome' && data.balance > 0 && data.status === 'active') {
          console.log('[Firebase onValue] AUTO-NAVIGATING to dashboard');
          setCurrentView('dashboard');
        } else {
          console.log('[Firebase onValue] NOT navigating. View:', currentViewRef.current, 'Balance:', data.balance, 'Status:', data.status);
        }
      }
    });
  };

  const handlePlayerLogin = async (name) => {
    const playerRef = ref(database, `players/${name}`);
    const snapshot = await get(playerRef);
    
    if (!snapshot.exists()) {
      // Create new player
      await set(playerRef, {
        name: name,
        balance: 0,
        totalWon: 0,
        totalLost: 0,
        gamesPlayed: 0,
        status: 'waiting', // waiting, active, cashed_out
        createdAt: Date.now(),
        lastPlayed: Date.now()
      });
    } else {
      // Update last played
      await update(playerRef, {
        lastPlayed: Date.now()
      });
    }
    
    setPlayerName(name);
    localStorage.setItem('playerName', name);
    loadPlayerData(name);
    setCurrentView('dashboard');
  };

  const handleCashOut = async () => {
    const playerRef = ref(database, `players/${playerName}`);
    await update(playerRef, {
      status: 'cashed_out',
      cashedOutAt: Date.now()
    });
    setCurrentView('leaderboard');
  };

  const updatePlayerBalance = async (newBalance, isWin, amount) => {
    const playerRef = ref(database, `players/${playerName}`);
    const updates = {
      balance: newBalance,
      gamesPlayed: (playerData?.gamesPlayed || 0) + 1,
      lastPlayed: Date.now()
    };

    if (isWin) {
      updates.totalWon = (playerData?.totalWon || 0) + amount;
    } else {
      updates.totalLost = (playerData?.totalLost || 0) + amount;
    }

    if (newBalance <= 0) {
      updates.status = 'waiting';
    }

    await update(playerRef, updates);
  };

  if (isAdmin) {
    return (
      <div className="app">
        <AdminPanel database={database} />
      </div>
    );
  }

  return (
    <div className="app">
      {currentView === 'welcome' && (
        <WelcomeScreen onLogin={handlePlayerLogin} />
      )}
      
      {currentView === 'dashboard' && playerData && (
        <PlayerDashboard
          playerData={playerData}
          onPlayGame={() => setCurrentView('game')}
          onViewLeaderboard={() => setCurrentView('leaderboard')}
          onCashOut={handleCashOut}
        />
      )}
      
      {currentView === 'game' && playerData && (
        <SlotMachine
          playerData={playerData}
          onBack={() => setCurrentView('dashboard')}
          onUpdateBalance={updatePlayerBalance}
          onViewLeaderboard={() => setCurrentView('leaderboard')}
        />
      )}
      
      {currentView === 'leaderboard' && (
        <Leaderboard
          database={database}
          onBack={() => setCurrentView(playerData?.balance > 0 ? 'dashboard' : 'welcome')}
        />
      )}
    </div>
  );
}

export default App;