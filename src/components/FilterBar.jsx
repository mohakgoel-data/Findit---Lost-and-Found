import React from 'react';
import { CATEGORIES } from '../context/AppContext';

export default function FilterBar({ search, setSearch, typeFilter, setTypeFilter, catFilter, setCatFilter }) {
  return (
    <div className="filter-bar">
      <div className="search-wrap">
        <span className="search-icon">🔍</span>
        <input 
          placeholder="Search items, locations..." 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
        />
      </div>
      <button 
        className={`filter-chip ${typeFilter === 'all' ? 'active' : ''}`} 
        onClick={() => setTypeFilter('all')}
      >
        All
      </button>
      <button 
        className={`filter-chip ${typeFilter === 'lost' ? 'active-lost' : ''}`} 
        onClick={() => setTypeFilter(typeFilter === 'lost' ? 'all' : 'lost')}
      >
        🔍 Lost
      </button>
      <button 
        className={`filter-chip ${typeFilter === 'found' ? 'active-found' : ''}`} 
        onClick={() => setTypeFilter(typeFilter === 'found' ? 'all' : 'found')}
      >
        ✦ Found
      </button>
      <select 
        style={{ padding: '0.5rem 0.75rem', borderRadius: '999px', fontSize: '0.82rem', border: '1px solid var(--border)' }} 
        value={catFilter} 
        onChange={e => setCatFilter(e.target.value)}
      >
        <option value="all">All Categories</option>
        {CATEGORIES.map(c => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    </div>
  );
}