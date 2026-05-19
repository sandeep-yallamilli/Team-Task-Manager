import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const AppLayout = ({ children, title, theme, onThemeToggle }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="app-shell flex min-h-screen">
      <div className="app-orb size-72 bg-sky-500/40 -top-20 -left-16"></div>
      <div className="app-orb size-80 bg-indigo-500/40 top-1/3 -right-24 [animation-delay:1.5s]"></div>
      <div className="app-orb size-64 bg-emerald-500/30 -bottom-24 left-1/3 [animation-delay:2.5s]"></div>
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <main className="flex-1 flex flex-col min-w-0 relative z-10">
        <Navbar
          title={title}
          onMenuClick={() => setIsSidebarOpen(true)}
          theme={theme}
          onThemeToggle={onThemeToggle}
        />
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
