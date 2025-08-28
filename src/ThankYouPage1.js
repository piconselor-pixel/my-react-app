import React from 'react';
import { useLocation, Link } from 'react-router-dom';

const ThankYouPage = () => {
  const location = useLocation();
  const referenceId = location.state?.referenceId || 'N/A';

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f9fafb',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '2rem',
        borderRadius: '0.5rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        maxWidth: '28rem',
        width: '100%',
        textAlign: 'center'
      }}>
        <svg
          style={{
            margin: '0 auto',
            height: '3rem',
            width: '3rem',
            color: '#10b981'
          }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
        <h2 style={{
          marginTop: '1rem',
          fontSize: '1.5rem',
          lineHeight: '2rem',
          fontWeight: '700',
          color: '#111827'
        }}>
          Application Submitted Successfully!
        </h2>
        <p style={{
          marginTop: '0.5rem',
          color: '#4b5563'
        }}>
          Your reference ID is: <span style={{
            fontFamily: 'monospace',
            fontWeight: '700'
          }}>{referenceId}</span>
        </p>
        <p style={{
          marginTop: '1rem',
          color: '#4b5563'
        }}>
          We've received your loan application and will process it shortly.
        </p>
        <div style={{
          marginTop: '1.5rem'
        }}>
          <Link
            to="/"
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#2563eb',
              color: 'white',
              borderRadius: '0.375rem',
              textDecoration: 'none',
              display: 'inline-block',
              transition: 'background-color 0.2s ease-in-out'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ThankYouPage;