import React from 'react';

export default function Sidebar({
  user,
  activeView,
  onNavigate,
  onOpenAddMember,
  isMobileOpen,
  setIsMobileOpen,
}) {
  const isTeamLead = user?.role === 'TEAM_LEAD';

  const navItems = isTeamLead
    ? [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'team', label: 'Team Overview' },
        { id: 'tasks', label: 'All Tasks' },
        { id: 'kanban', label: 'Kanban Board' },
      ]
    : [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'tasks', label: 'My Tasks' },
        { id: 'kanban', label: 'Kanban Board' },
      ];

  const handleClick = (id) => {
    onNavigate(id);
    if (setIsMobileOpen) setIsMobileOpen(false);
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isMobileOpen ? 'open' : ''}`}
        onClick={() => setIsMobileOpen(false)}
      />

      <aside className={`sidebar ${isMobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-row">
            <div className="brand-logo">TF</div>
            <div>
              <span className="brand-name">TaskFlow</span>
              <span className="brand-subtitle">
                {isTeamLead ? 'Team Lead Portal' : 'Member Workspace'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setIsMobileOpen(false)}
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="sidebar-section-label">Navigation</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleClick(item.id)}
              className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            >
              <span>{item.label}</span>
            </button>
          ))}

          {isTeamLead && (
            <button
              type="button"
              onClick={() => {
                onOpenAddMember();
                if (setIsMobileOpen) setIsMobileOpen(false);
              }}
              className="nav-item"
            >
              <span>+ Add Member</span>
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <p className="user-card-name">{user?.name || 'User'}</p>
            <p className="user-card-email">{user?.email || ''}</p>
            <span className={`role-pill ${isTeamLead ? 'lead' : 'member'}`}>
              {isTeamLead ? 'Team Lead' : 'Team Member'}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
