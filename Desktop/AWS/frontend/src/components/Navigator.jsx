import React from 'react';

const TABS = [
  { id: 'home',      label: 'Home',      icon: '🏠' },
  { id: 'history',   label: 'History',   icon: '📜' },
  { id: 'favorites', label: 'Favorites', icon: '❤️' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
];

export default function Navigator({ activePage, onNavigate }) {
  return (
    <nav className="navigator" aria-label="Main navigation">
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`nav-tab${activePage === tab.id ? ' active' : ''}`}
          onClick={() => onNavigate(tab.id)}
          aria-current={activePage === tab.id ? 'page' : undefined}
        >
          <span aria-hidden="true">{tab.icon}</span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
