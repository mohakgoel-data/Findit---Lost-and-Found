import React from 'react';
import { CAT_ICONS, fmt, timeAgo } from '../context/AppContext';

export function Badge({ type, label }) {
  return <span className={`badge badge-${type}`}>{label || type}</span>;
}

export default function ItemCard({ item, onClick }) {
  const icon = CAT_ICONS[item.category] || '📦';
  
  return (
    <div className={`item-card ${item.type}`} onClick={() => onClick(item)}>
      <div className="item-card-img">
        {item.imageUrl ? <img src={item.imageUrl} alt={item.title} /> : <span>{icon}</span>}
      </div>
      <div className="card-badges">
        <Badge type={item.type} label={item.type === 'lost' ? 'Lost' : 'Found'} />
        <Badge type={`status-${item.status}`} label={item.status} />
        <span className="badge badge-cat">{item.category}</span>
      </div>
      <div className="card-title">{item.title}</div>
      <div className="card-desc">{item.description}</div>
      <div className="card-meta">
        <div className="card-meta-row">📍 {item.location}</div>
        <div className="card-meta-row">📅 {fmt(item.date)}</div>
      </div>
      <div className="card-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: '0.625rem', marginTop: '0.25rem' }}>
        <div className="card-poster">by {item.userName}</div>
        <div className="card-date">{timeAgo(item.createdAt)}</div>
      </div>
    </div>
  );
}