import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoanApplicationForm from './LoanApplicationForm8';
import AdminDashboard from './AdminDashboard9';
import AdminLogin from './AdminLogin2';
import ThankYouPage from './ThankYouPage1';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Basic navigation for testing */}
        <nav style={{ padding: '1rem', background: '#eee' }}>
          <a href="/" style={{ marginRight: '1rem' }}>Application Form</a>
          <a href="/admin" style={{ marginRight: '1rem' }}>Admin Dashboard</a>
          <a href="/thank-you"style={{ marginRight: '1rem' }}>Thank You</a>
          <a href="/Admin-login">Admin Login</a>
        </nav>

        <Routes>
          <Route path="/" element={<LoanApplicationForm />} />
          <Route path="/Admin-Login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/thank-you" element={<ThankYouPage />} />
          
          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;