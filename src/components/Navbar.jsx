import React, { useContext } from 'react';
import { AuthContext } from '../context/AppContext';

export default function Navbar({ page, setPage, showAuthModal, setShowAuthModal }) {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav>
      <div className="nav-brand" onClick={() => setPage('home')}>
        📍<span>Find</span>It
      </div>
      <div className="nav-links">
        <button className={`nav-btn ${page === 'home' ? 'active' : ''}`} onClick={() => setPage('home')}>Browse</button>
        <button className={`nav-btn ${page === 'dashboard' ? 'active' : ''}`} onClick={() => setPage('dashboard')}>Dashboard</button>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div className="nav-dot" title={user.email}>{user.initials}</div>
            <button className="nav-btn" onClick={() => { logout(); setPage('home'); }}>Log out</button>
          </div>
        ) : (
          <button className="nav-btn-primary" onClick={() => setShowAuthModal(true)}>Log In</button>
        )}
      </div>
    </nav>
  );
}