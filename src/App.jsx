import React, { useState } from 'react';
import { ToastProvider, AuthProvider, ItemProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage'; // Assuming Dashboard translated to JSX
import AuthPage from './pages/AuthPage';           // Assuming AuthPage translated to JSX
import { AuthModal } from './components/Modals';

export default function App() {
  const [page, setPage] = useState('home');
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <ToastProvider>
      <AuthProvider>
        <ItemProvider>
          <div>
            <Navbar page={page} setPage={setPage} showAuthModal={showAuthModal} setShowAuthModal={setShowAuthModal} />
            
            {page === 'home' && <HomePage setPage={setPage} />}
            {page === 'dashboard' && <DashboardPage setPage={setPage} />}
            {page === 'auth' && <AuthPage setPage={setPage} />}
            
            {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
          </div>
        </ItemProvider>
      </AuthProvider>
    </ToastProvider>
  );
}