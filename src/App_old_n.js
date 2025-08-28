import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoanApplicationForm from './LoanApplicationForm9';
import AdminDashboard from './AdminDashboard9';
import AdminLogin from './AdminLogin2';
import ThankYouPage from './ThankYouPage1';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Basic navigation for testing */}
        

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