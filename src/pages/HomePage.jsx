import React, { useState, useMemo, useEffect, useContext, useCallback } from 'react';
import { ItemContext, AuthContext } from '../context/AppContext';
import ItemCard from '../components/ItemCard';
import FilterBar from '../components/FilterBar';
import { ItemDetailModal, PostModal, AuthModal } from '../components/Modals'; 

export default function HomePage({ setPage }) {
  const { items } = useContext(ItemContext);
  const { user } = useContext(AuthContext);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [showPost, setShowPost] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setTimeout(() => setLoading(false), 700); }, []);

  const filtered = useMemo(() => {
    return items.filter(it => {
      const q = search.toLowerCase();
      const matchSearch = !q || it.title.toLowerCase().includes(q) || it.description.toLowerCase().includes(q) || it.location.toLowerCase().includes(q);
      const matchType = typeFilter === 'all' || it.type === typeFilter;
      const matchCat = catFilter === 'all' || it.category === catFilter;
      return matchSearch && matchType && matchCat;
    });
  }, [items, search, typeFilter, catFilter]);

  const stats = useMemo(() => ({
    total: items.length,
    lost: items.filter(i => i.type === 'lost').length,
    found: items.filter(i => i.type === 'found').length,
    resolved: items.filter(i => i.status === 'resolved').length
  }), [items]);

  const handlePostClick = useCallback(() => {
    if (!user) { setShowAuth(true); return; }
    setShowPost(true);
  }, [user]);

  return (
    <div className="page">
      <div className="hero">
        <div className="hero-eyebrow">Campus Lost & Found</div>
        <h1>Find what's <em>yours</em>.</h1>
        <p>A structured, trackable platform for reporting and recovering lost items on campus.</p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={handlePostClick}>+ Post an Item</button>
          <button className="btn btn-secondary" onClick={() => setPage('dashboard')}>My Dashboard</button>
        </div>
      </div>

      <div className="stats-bar">
        {[
          ['Total Posts', stats.total], 
          ['Lost Items', stats.lost], 
          ['Found Items', stats.found], 
          ['Resolved', stats.resolved]
        ].map(([l, n]) => (
          <div className="stat" key={l}>
            <div className="stat-n">{n}</div>
            <div className="stat-l">{l}</div>
          </div>
        ))}
      </div>

      <FilterBar 
        search={search} setSearch={setSearch} 
        typeFilter={typeFilter} setTypeFilter={setTypeFilter} 
        catFilter={catFilter} setCatFilter={setCatFilter} 
      />

      {loading ? (
        <div className="feed">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', height: '280px' }}>
              <div className="skeleton" style={{ height: '130px', marginBottom: '0.75rem' }}></div>
              <div className="skeleton" style={{ height: '16px', width: '60%', marginBottom: '0.5rem' }}></div>
              <div className="skeleton" style={{ height: '12px', width: '80%' }}></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="feed">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <h3>Nothing found</h3>
              <p style={{ fontSize: '0.88rem' }}>Try adjusting your filters or be the first to post.</p>
              <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={handlePostClick}>+ Post an Item</button>
            </div>
          ) : (
            filtered.map(item => <ItemCard key={item.id} item={item} onClick={setSelected} />)
          )}
        </div>
      )}

      {selected && <ItemDetailModal item={selected} onClose={() => setSelected(null)} />}
      {showPost && <PostModal onClose={() => setShowPost(false)} />}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}