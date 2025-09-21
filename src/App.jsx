import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [score, setScore] = useState(0);
  const [user, setUser] = useState(null);
  
  // This line must be here to define 'tg' for the whole component
  const tg = window.Telegram.WebApp;

  useEffect(() => {
    if (tg.initDataUnsafe?.user) {
      const telegramUser = tg.initDataUnsafe.user;
      const fetchUser = async () => {
        try {
          const response = await axios.get(`${API_URL}/user/${telegramUser.id}`);
          setUser(response.data);
          setScore(response.data.quest_coins);
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      };
      fetchUser();
    }
  }, []); 

  const handleTap = async () => {
    // Now this line will work because 'tg' is defined above
    tg.HapticFeedback.impactOccurred('light'); 
    
    if (!user) return;
    const newScore = score + 1;
    setScore(newScore);
    try {
      await axios.post(`${API_URL}/tap`, {
        userId: user.id,
        taps: 1
      });
    } catch (error) {
      console.error("Error saving tap:", error);
    }
  };

  if (!tg.initDataUnsafe?.user) {
    return <div className="app"><h1>Please open this app in Telegram.</h1></div>;
  }

  return (
    <div className="app">
      <div className="score-display">
        <h2>Welcome, {tg.initDataUnsafe.user.first_name}!</h2>
        <h3>{score.toLocaleString()}</h3>
      </div>
      <div className="tapper-zone" onClick={handleTap}>
        <img src="/coin.png" alt="Tap Coin" className="tapper-coin" />
      </div>
    </div>
  );
}

export default App;