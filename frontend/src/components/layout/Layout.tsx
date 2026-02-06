import React from 'react';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-surface-background font-sans selection:bg-brand-primary/20">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="mt-auto py-8 border-t border-slate-100 italic text-center text-sm text-slate-400">
        &copy; {new Date().getFullYear()} Payment Integration Demo. All rights reserved.
      </footer>
    </div>
  );
};

export default Layout;
