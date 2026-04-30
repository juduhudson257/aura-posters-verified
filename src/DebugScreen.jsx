import React from 'react';
export default function DebugScreen() {
  return (
    <div style={{ 
      background: '#000', 
      color: '#0f0', 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center',
      fontFamily: 'monospace'
    }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>SYSTEM PULSE: ACTIVE</h1>
      <p>If you can see this, the core system is working.</p>
      <p style={{ marginTop: '2rem', color: '#555' }}>Bypassing App.jsx...</p>
    </div>
  );
}
