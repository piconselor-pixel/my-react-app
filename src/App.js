import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import LoanApplicationForm from './LoanApplicationForm9';
import AdminDashboard from './AdminDashboard9';
import AdminLogin from './AdminLogin2';
import ThankYouPage from './ThankYouPage1';

// SplashScreen component
const SplashScreen = () => (
  <div style={styles.overlay}>
    <img src="/logo192.png" alt="Logo" style={styles.logo} />
    <p style={styles.text}>Loading Your App...</p>
  </div>
);

// Main App wrapper with splash screen
function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const splashTimer = setTimeout(() => setFadeOut(true), 3000);
    const removeTimer = setTimeout(() => setShowSplash(false), 3800);
    return () => {
      clearTimeout(splashTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (showSplash) {
    return (
      <div style={{
        ...styles.overlay,
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 0.8s ease',
      }}>
        <img src="/logo192.png" alt="Logo" style={{
          ...styles.logo,
          animation: fadeOut ? 'none' : 'pulse 2.4s infinite',
        }} />
        <p style={styles.text}>Loading Your App...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<LoanApplicationForm />} />
          <Route path="/Admin-Login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/thank-you" element={<ThankYouPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

// Inline keyframes injection for pulse animation
const addKeyframes = () => {
  const sheet = document.styleSheets[0];
  const hasPulse = Array.from(sheet.cssRules).some(rule => rule.name === 'pulse');
  if (!hasPulse) {
    sheet.insertRule(`
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.05); opacity: 0.7; }
      }
    `, sheet.cssRules.length);
  }
};

if (typeof window !== 'undefined') addKeyframes();

const styles = {
  overlay: {
    position: 'fixed',
    top:0, left:0, right:0, bottom:0,
    backgroundColor: '#3182ce',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    zIndex: 9999,
    color: 'white',
  },
  logo: {
    width: 150,
    height: 150,
    animationName: 'pulse',
    animationDuration: '2.4s',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'ease-in-out',
  },
  text: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: '600',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
};

export default App;
