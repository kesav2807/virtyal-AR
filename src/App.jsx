import React from 'react';
import VirtualTryOn from './components/VirtualTryOn';
import { ShoppingCart, User, Menu } from 'lucide-react';

function App() {
  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">AURUM AR</div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <ShoppingCart size={20} style={{ cursor: 'pointer', opacity: 0.8 }} />
          <User size={20} style={{ cursor: 'pointer', opacity: 0.8 }} />
          <Menu size={20} style={{ cursor: 'pointer', opacity: 0.8 }} />
        </div>
      </header>

      <main className="main-content">
        <VirtualTryOn />
      </main>

      <div style={{ 
        position: 'absolute', 
        bottom: '2rem', 
        left: '2rem', 
        maxWidth: '250px',
        fontSize: '0.75rem',
        opacity: 0.6,
        pointerEvents: 'none'
      }}>
        <p>Experience the future of jewelry shopping. Our AI-powered AR try-on brings the showroom to you with real-time precision.</p>
      </div>
    </div>
  );
}

export default App;
