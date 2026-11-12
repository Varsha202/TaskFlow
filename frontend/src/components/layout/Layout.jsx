import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout({
  activePage,
  onNavigate,
  searchTerm,
  setSearchTerm,
  onOpenAddTask,
  children,
}) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const pageTitles = {
    dashboard: 'Dashboard',
    'all-tasks': 'All Tasks',
    'my-tasks': 'My Tasks',
    kanban: 'Kanban Board',
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Header
          pageTitle={pageTitles[activePage] || 'TaskFlow'}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          onOpenAddTask={onOpenAddTask}
          onToggleMobileMenu={() => setIsMobileOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
