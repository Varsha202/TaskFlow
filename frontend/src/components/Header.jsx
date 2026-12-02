import React from 'react';

export default function Header({
  title,
  user,
  searchTerm,
  setSearchTerm,
  showSearch = false,
  onOpenAddTask,
  onLogout,
  onToggleMobileMenu,
}) {
  const isTeamLead = user?.role === 'TEAM_LEAD';
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onToggleMobileMenu}
          aria-label="Open menu"
        >
          ☰
        </button>

        <div>
          <h1 className="header-title">{title}</h1>
          <p className="header-subtitle">
            Welcome, {user?.name || 'User'} · {currentDate}
          </p>
        </div>
      </div>

      <div className="header-right">
        {showSearch && (
          <div className="search-box">
            <span className="search-icon" aria-hidden="true">🔍</span>
            <input
              type="text"
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search tasks"
            />
            {searchTerm && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        )}

        {isTeamLead && onOpenAddTask && (
          <button type="button" className="btn btn-primary" onClick={onOpenAddTask}>
            + Assign Task
          </button>
        )}

        <button type="button" className="btn btn-secondary" onClick={onLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
