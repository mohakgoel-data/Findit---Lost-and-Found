import React, { useState, useContext } from 'react';
import { AuthContext, ItemContext, timeAgo } from '../context/AppContext';
import ItemCard, { Badge } from '../components/ItemCard';
import { ItemDetailModal, PostModal } from '../components/Modals';

export default function DashboardPage({ setPage }) {
  const { user } = useContext(AuthContext);
  const { items, claims } = useContext(ItemContext);
  const [tab, setTab] = useState('posts');
  const [selected, setSelected] = useState(null);
  const [showPost, setShowPost] = useState(false);

  if (!user) {
    return (
      <div className="page">
        <div className="dash-wrap">
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔐</div>
            <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.75rem' }}>Log in to view your dashboard</h2>
            <button className="btn btn-primary" onClick={() => setPage('auth')}>Log In / Sign Up</button>
          </div>
        </div>
      </div>
    );
  }

  const myPosts = items.filter(i => i.userId === user.id);
  const myClaims = claims.filter(c => c.claimerId === user.id);
  const myStats = {
    posts: myPosts.length,
    active: myPosts.filter(i => i.status === 'active').length,
    claims: myClaims.length,
    resolved: myPosts.filter(i => i.status === 'resolved').length
  };

  return (
    <div className="page">
      <div className="dash-wrap">
        <div className="dash-header">
          <h2>Hi, {user.name} 👋</h2>
          <p>{user.email} · Campus FindIt</p>
        </div>
        
        <div className="dash-stats">
          {[
            ['My Posts', myStats.posts], 
            ['Active', myStats.active], 
            ['Claims Sent', myStats.claims], 
            ['Resolved', myStats.resolved]
          ].map(([l, n]) => (
            <div key={l} className="dash-stat-card">
              <div className="dash-stat-n">{n}</div>
              <div className="dash-stat-l">{l}</div>
            </div>
          ))}
        </div>

        <div className="dash-tabs">
          {['posts', 'claims'].map(t => (
            <button 
              key={t} 
              className={`dash-tab ${tab === t ? 'active' : ''}`} 
              onClick={() => setTab(t)}
            >
              {t === 'posts' ? `My Posts (${myPosts.length})` : `My Claims (${myClaims.length})`}
            </button>
          ))}
        </div>

        {tab === 'posts' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
              <button className="btn btn-primary" onClick={() => setShowPost(true)}>+ New Post</button>
            </div>
            {myPosts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--ink-muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📝</div>
                <p>No posts yet. Report a lost or found item!</p>
                <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setShowPost(true)}>Post Item</button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '1rem' }}>
                {myPosts.map(item => <ItemCard key={item.id} item={item} onClick={setSelected} />)}
              </div>
            )}
          </div>
        )}

        {tab === 'claims' && (
          <div>
            {myClaims.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--ink-muted)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📨</div>
                <p>No claim requests sent yet.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {myClaims.map(c => {
                  const relItem = items.find(i => i.id === c.itemId);
                  return (
                    <div key={c.id} className="claim-item">
                      <div className="claim-item-header">
                        <div>
                          <strong style={{ fontSize: '0.9rem' }}>{relItem ? relItem.title : 'Deleted item'}</strong>
                          {relItem && <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginLeft: '0.5rem' }}>({relItem.location})</span>}
                        </div>
                        <Badge type={`status-${c.status}`} label={c.status} />
                      </div>
                      <p className="claim-msg">"{c.message}"</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: '0.4rem', fontFamily: 'var(--font-mono)' }}>{timeAgo(c.createdAt)}</p>
                      {c.status === 'approved' && (
                        <p style={{ color: 'var(--found)', fontSize: '0.84rem', marginTop: '0.5rem', fontWeight: '500' }}>✓ Approved — contact the poster to collect your item.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {selected && <ItemDetailModal item={selected} onClose={() => setSelected(null)} />}
      {showPost && <PostModal onClose={() => setShowPost(false)} />}
    </div>
  );
}