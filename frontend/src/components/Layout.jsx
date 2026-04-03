// ============================================
// LAYOUT COMPONENT
// ============================================
// Wraps all pages with Navbar and consistent theme-aware styling.
// ============================================

import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
};

export default Layout;
