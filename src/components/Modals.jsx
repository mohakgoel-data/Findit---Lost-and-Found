import React, { useState, useContext, useRef } from 'react';
import { AuthContext, ItemContext, ToastContext, CATEGORIES, LOCATIONS, CAT_ICONS, fmt, timeAgo } from '../context/AppContext';
import { Badge } from './ItemCard';

export function ItemDetailModal({ item, onClose }) {
  const { user } = useContext(AuthContext);
  const { addClaim, respondClaim, getItemClaims, deleteItem, updateItem } = useContext(ItemContext);
  const toast = useContext(ToastContext);
  
  const [showClaim, setShowClaim] = useState(false);
  const [claimMsg, setClaimMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDesc, setEditDesc] = useState(item.description);
  
  const isOwner = user && user.id === item.userId;
  const itemClaims = getItemClaims(item.id);
  const icon = CAT_ICONS[item.category] || '📦';
  const alreadyClaimed = user && itemClaims.some(c => c.claimerId === user.id);

  const handleClaim = async () => {
    if (!user) { toast('Please log in to send a claim', 'error'); return; }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 400));
    addClaim({ itemId: item.id, claimerId: user.id, claimerName: user.name, message: claimMsg });
    toast('Claim request sent!', 'success');
    setShowClaim(false); setClaimMsg(''); setSubmitting(false);
  };

  const handleDelete = () => {
    deleteItem(item.id);
    toast('Post deleted', 'success');
    onClose();
  };

  const handleSaveEdit = () => {
    updateItem(item.id, { title: editTitle, description: editDesc });
    toast('Post updated', 'success');
    setEditMode(false);
  };

  return (
    <div className="overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="card-badges" style={{ marginBottom: '0.5rem' }}>
              <Badge type={item.type} label={item.type === 'lost' ? 'Lost' : 'Found'} />
              <Badge type={`status-${item.status}`} label={item.status} />
              <span className="badge badge-cat">{item.category}</span>
            </div>
            {editMode ? (
              <input 
                value={editTitle} 
                onChange={e => setEditTitle(e.target.value)} 
                style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', width: '100%' }} 
              />
            ) : (
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>{item.title}</h2>
            )}
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {item.imageUrl ? (
            <img className="detail-img" src={item.imageUrl} alt={item.title} />
          ) : (
            <div className="detail-img-placeholder">{icon}</div>
          )}
          
          {editMode ? (
            <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} />
          ) : (
            <p style={{ color: 'var(--ink-light)', fontSize: '0.93rem', lineHeight: '1.6' }}>{item.description}</p>
          )}

          <div className="detail-grid">
            <div className="detail-field">
              <div className="detail-label">Location</div>
              <div className="detail-value">📍 {item.location}</div>
            </div>
            <div className="detail-field">
              <div className="detail-label">Date</div>
              <div className="detail-value">{fmt(item.date)}</div>
            </div>
            <div className="detail-field">
              <div className="detail-label">Posted by</div>
              <div className="detail-value">{item.userName}</div>
            </div>
            <div className="detail-field">
              <div className="detail-label">Posted</div>
              <div className="detail-value">{timeAgo(item.createdAt)}</div>
            </div>
          </div>

          {!isOwner && item.status === 'active' && !alreadyClaimed && (
            <div className="claim-alert">
              <strong>{item.type === 'lost' ? '✦ Is this your item?' : '✦ Did you lose this?'}</strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-light)' }}>Send a claim request to the poster. They will verify and get back to you.</p>
              {showClaim ? (
                <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <textarea 
                    placeholder="Describe how you know this is your item (any distinguishing details)..."
                    value={claimMsg} 
                    onChange={e => setClaimMsg(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary btn-sm" onClick={handleClaim} disabled={submitting || !claimMsg.trim()}>
                      {submitting ? 'Sending...' : 'Send Claim'}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setShowClaim(false)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <button className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => setShowClaim(true)}>Send Claim Request</button>
              )}
            </div>
          )}

          {alreadyClaimed && (
            <div className="claim-alert">
              <strong>✓ Claim request sent</strong>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-light)' }}>Waiting for the owner to respond.</p>
            </div>
          )}

          {isOwner && itemClaims.length > 0 && (
            <div>
              <div className="section-title">Claim Requests ({itemClaims.length})</div>
              <div className="claims-list">
                {itemClaims.map(c => (
                  <div key={c.id} className="claim-item">
                    <div className="claim-item-header">
                      <strong style={{ fontSize: '0.88rem' }}>{c.claimerName}</strong>
                      <Badge type={`status-${c.status}`} label={c.status} />
                    </div>
                    <p className="claim-msg">{c.message}</p>
                    {c.status === 'pending' && (
                      <div className="claim-actions">
                        <button className="btn btn-success btn-sm" onClick={() => { respondClaim(c.id, true); toast('Claim approved! Item resolved.', 'success'); onClose(); }}>✓ Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => { respondClaim(c.id, false); toast('Claim rejected.'); }}>✕ Reject</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {isOwner && itemClaims.length === 0 && item.status === 'active' && (
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', textAlign: 'center', padding: '0.5rem' }}>No claim requests yet.</p>
          )}
        </div>

        {isOwner && (
          <div className="modal-footer">
            {editMode ? (
              <>
                <button className="btn btn-primary btn-sm" onClick={handleSaveEdit}>Save</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(false)}>Cancel</button>
              </>
            ) : (
              <>
                <button className="btn btn-ghost btn-sm" onClick={handleDelete} style={{ color: '#c62828', borderColor: '#c62828' }}>Delete</button>
                <button className="btn btn-secondary btn-sm" onClick={() => setEditMode(true)}>Edit</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function PostModal({ onClose }) {
  const { user } = useContext(AuthContext);
  const { addItem } = useContext(ItemContext);
  const toast = useContext(ToastContext);
  
  const [form, setForm] = useState({
    type: 'lost', title: '', description: '', category: 'Electronics',
    location: 'Library', date: new Date().toISOString().slice(0, 10), imageUrl: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [imgPreview, setImgPreview] = useState('');
  const fileRef = useRef();

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleImage = e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setImgPreview(ev.target.result); set('imageUrl', ev.target.result); };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast('Please add a title', 'error'); return; }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 500));
    addItem({ ...form, userId: user.id, userName: user.name });
    toast('Item posted successfully!', 'success');
    setSubmitting(false); 
    onClose();
  };

  return (
    <div className="overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>Post an Item</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Type</label>
            <div className="type-toggle">
              <button className={`type-btn lost ${form.type === 'lost' ? 'sel' : ''}`} onClick={() => set('type', 'lost')}>🔍 I Lost Something</button>
              <button className={`type-btn found ${form.type === 'found' ? 'sel' : ''}`} onClick={() => set('type', 'found')}>✦ I Found Something</button>
            </div>
          </div>
          <div className="form-group">
            <label>Title *</label>
            <input placeholder="e.g. Black AirPods Case" value={form.title} onChange={e => set('title', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea placeholder="Any identifiable details, color, brand, markings..." value={form.description} onChange={e => set('description', e.target.value)} />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Location</label>
              <select value={form.location} onChange={e => set('location', e.target.value)}>
                {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Date</label>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Photo (optional)</label>
            <div className="img-upload" onClick={() => fileRef.current.click()}>
              <input type="file" accept="image/*" ref={fileRef} onChange={handleImage} />
              {imgPreview ? (
                <img src={imgPreview} className="img-preview" alt="preview" />
              ) : (
                <div>
                  <div style={{ fontSize: '1.5rem' }}>📷</div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>Click to upload image</div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Posting...' : 'Post Item'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AuthModal({ onClose }) {
  const { login, signup, loading } = useContext(AuthContext);
  const toast = useContext(ToastContext);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async () => {
    if (!email) { toast('Enter your email', 'error'); return; }
    if (mode === 'signup' && !name) { toast('Enter your name', 'error'); return; }
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await signup(name, email, password);
      }
      toast('Welcome!', 'success');
      onClose();
    } catch(e) { 
      console.error(e);
      toast('Unable to Login.', 'error'); 
    }
  };

  return (
    <div className="overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>
            {mode === 'login' ? 'Welcome back' : 'Join FindIt'}
          </h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {mode === 'signup' && (
            <div className="form-group">
              <label>Full Name</label>
              <input placeholder="Mohak Goel" value={name} onChange={e => setName(e.target.value)} />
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
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Loading...' : mode === 'login' ? 'Log In' : 'Create Account'}
          </button>
          <p className="auth-switch">
            {mode === 'login' ? 'New here? ' : 'Already have an account? '}
            <span className="auth-link" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Create account' : 'Log in'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}