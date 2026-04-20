import React, { useState, useEffect, useContext } from 'react';
import { AuthContext, ToastContext } from '../context/AppContext';

export default function AuthPage({ setPage }) {
  const { login, signup, loading, user } = useContext(AuthContext);
  const toast = useContext(ToastContext);
  
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@campus.edu');
  const [password, setPassword] = useState('password');

  useEffect(() => { 
    if (user) setPage('home'); 
  }, [user, setPage]);

  const handleSubmit = async () => {
    try {
      if (mode === 'login') await login(email, password);
      else await signup(name, email);
      toast('Welcome to FindIt!', 'success');
      setPage('home');
    } catch(e) { 
      toast('Error occurred', 'error'); 
    }
  };

  return (
    <div className="page">
      <div className="auth-wrap">
        <div className="auth-header">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
          <p>Campus Lost & Found — FindIt</p>
        </div>
        <div className="auth-card">
          {mode === 'signup' && (
            <div className="form-group">
              <label>Full Name</label>
              <input placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input type="email" placeholder="you@university.edu" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', padding: '0.875rem' }} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Loading...' : mode === 'login' ? 'Log In' : 'Create Account'}
          </button>
          <p className="auth-switch">
            {mode === 'login' ? 'New here? ' : 'Have an account? '}
            <span className="auth-link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </span>
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
            Demo: pre-filled credentials, any email works
          </p>
        </div>
      </div>
    </div>
  );
}