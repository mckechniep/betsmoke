// ============================================
// NAVBAR COMPONENT
// ============================================
// Responsive navbar with mobile hamburger menu

import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { adminApi } from '../api/client';
import AppIcon from './AppIcon';
import logoMark from '../assets/logo-mark.png';

const Navbar = () => {
  const { isAuthenticated, user, logout, token } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  // ============================================
  // STATE
  // ============================================
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAdminDropdownOpen, setIsAdminDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);
  const [cacheStats, setCacheStats] = useState(null);
  const [isLoadingCache, setIsLoadingCache] = useState(false);
  const [cacheMessage, setCacheMessage] = useState(null);
  const [flushPrefix, setFlushPrefix] = useState('');

  // Refs for detecting clicks outside dropdowns
  const dropdownRef = useRef(null);
  const adminDropdownRef = useRef(null);

  // ============================================
  // CLICK OUTSIDE HANDLER
  // ============================================
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (isAdminDropdownOpen && adminDropdownRef.current && !adminDropdownRef.current.contains(event.target)) {
        setIsAdminDropdownOpen(false);
      }
    };

    if (isDropdownOpen || isAdminDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen, isAdminDropdownOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // ============================================
  // HANDLERS
  // ============================================
  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleAdminDropdown = () => {
    setIsAdminDropdownOpen(!isAdminDropdownOpen);
    setSyncMessage(null);
    setCacheStats(null);
    setCacheMessage(null);
    setFlushPrefix('');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleSyncTypes = async () => {
    setIsSyncing(true);
    setSyncMessage(null);

    try {
      const result = await adminApi.syncTypes(token);
      setSyncMessage({
        type: 'success',
        text: `Synced ${result.result.totalFromAPI} types (${result.result.inserted} new, ${result.result.updated} updated)`
      });
    } catch (error) {
      setSyncMessage({
        type: 'error',
        text: error.message || 'Failed to sync types'
      });
    } finally {
      setIsSyncing(false);
    }
  };

  // ============================================
  // CACHE MANAGEMENT HANDLERS
  // ============================================
  const handleViewCacheStats = async () => {
    setIsLoadingCache(true);
    setCacheMessage(null);

    try {
      const result = await adminApi.getCacheStats(token);
      setCacheStats(result.data);
    } catch (error) {
      setCacheMessage({ type: 'error', text: error.message || 'Failed to load cache stats' });
    } finally {
      setIsLoadingCache(false);
    }
  };

  const handleFlushCache = async () => {
    setIsLoadingCache(true);
    setCacheMessage(null);

    try {
      await adminApi.flushCache(token);
      setCacheMessage({ type: 'success', text: 'Cache flushed successfully' });
      setCacheStats(null);
    } catch (error) {
      setCacheMessage({ type: 'error', text: error.message || 'Failed to flush cache' });
    } finally {
      setIsLoadingCache(false);
    }
  };

  const handleFlushByPrefix = async () => {
    if (!flushPrefix.trim()) return;
    setIsLoadingCache(true);
    setCacheMessage(null);

    try {
      const result = await adminApi.flushCacheByPrefix(flushPrefix.trim(), token);
      setCacheMessage({ type: 'success', text: result.message || `Flushed keys with prefix "${flushPrefix.trim()}"` });
      setFlushPrefix('');
    } catch (error) {
      setCacheMessage({ type: 'error', text: error.message || 'Failed to flush by prefix' });
    } finally {
      setIsLoadingCache(false);
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <nav className="glass-nav sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" onClick={closeMobileMenu}>
            <img src={logoMark} alt="BetSmoke" className="h-8 w-8" />
            <span
              className="text-xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
            >
              BetSmoke
            </span>
          </Link>

          {/* Desktop Navigation - Hidden on mobile */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/fixtures" className="text-[var(--text-secondary)] hover:text-[var(--accent-hover)] transition-colors">
              Fixtures
            </Link>
            <Link to="/teams" className="text-[var(--text-secondary)] hover:text-[var(--accent-hover)] transition-colors">
              Teams
            </Link>
            <Link to="/competitions" className="text-[var(--text-secondary)] hover:text-[var(--accent-hover)] transition-colors">
              Competitions
            </Link>
            {isAuthenticated && (
              <Link to="/notes" className="text-[var(--text-secondary)] hover:text-[var(--accent-hover)] transition-colors">
                Notes
              </Link>
            )}

            {/* "More" Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={toggleDropdown}
                className={`flex items-center space-x-1 transition-colors ${
                  isDropdownOpen ? 'text-[var(--accent-hover)]' : 'text-[var(--text-secondary)] hover:text-[var(--accent-hover)]'
                }`}
              >
                <span>More</span>
                <AppIcon
                  name={isDropdownOpen ? 'close' : 'chevron-down'}
                  size="xs"
                  className="text-current"
                />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[var(--bg-secondary)] border border-[var(--glass-border)] rounded-md shadow-lg py-1 z-50">
                  <Link
                    to="/model-performance"
                    className="block px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--accent-hover)] transition-colors"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Model Performance
                  </Link>
                  <Link
                    to="/model-architecture"
                    className="block px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--accent-hover)] transition-colors"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    Model Architecture
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Auth Section - Hidden on mobile */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="btn-ghost p-2 rounded-lg"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <AppIcon name="sun" size="md" />
              ) : (
                <AppIcon name="moon" size="md" />
              )}
            </button>

            {isAuthenticated ? (
              <>
                <Link
                  to="/settings"
                  className="text-sm text-[var(--text-muted)] hover:text-[var(--accent-hover)] transition-colors"
                  title="Account Settings"
                >
                  <AppIcon name="settings" size="sm" className="inline mr-1 text-[var(--text-muted)]" />
                  {user?.email}
                </Link>

                {/* Admin Dropdown */}
                {user?.isAdmin && (
                  <div className="relative" ref={adminDropdownRef}>
                    <button
                      onClick={toggleAdminDropdown}
                      className={`text-sm px-3 py-1.5 rounded transition-colors ${
                        isAdminDropdownOpen
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white'
                      }`}
                    >
                      Admin
                    </button>

                    {isAdminDropdownOpen && (
                      <div className="absolute top-full right-0 mt-2 w-80 bg-[var(--bg-secondary)] border border-[var(--glass-border)] rounded-md shadow-lg py-2 z-50">
                        {/* Types Section */}
                        <div className="px-4 py-2 border-b border-[var(--glass-border)]">
                          <span className="text-xs text-[var(--text-muted)] uppercase tracking-wide">Types</span>
                        </div>

                        <button
                          onClick={handleSyncTypes}
                          disabled={isSyncing}
                          className="w-full text-left px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors disabled:opacity-50"
                        >
                          {isSyncing ? (
                            <span className="flex items-center">
                              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-[var(--text-primary)]" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Syncing Types...
                            </span>
                          ) : (
                            'Sync SportsMonks Types'
                          )}
                        </button>

                        {syncMessage && (
                          <div className={`mx-4 mt-2 p-2 rounded text-xs ${
                            syncMessage.type === 'success'
                              ? 'bg-[var(--success-muted)] text-[var(--success)]'
                              : 'bg-[var(--danger-muted)] text-[var(--danger)]'
                          }`}>
                            {syncMessage.text}
                          </div>
                        )}

                        {/* Cache Section */}
                        <div className="px-4 py-2 mt-1 border-t border-b border-[var(--glass-border)]">
                          <span className="text-xs text-[var(--text-muted)] uppercase tracking-wide">Cache</span>
                        </div>

                        {/* View Stats */}
                        <button
                          onClick={handleViewCacheStats}
                          disabled={isLoadingCache}
                          className="w-full text-left px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] transition-colors disabled:opacity-50"
                        >
                          {isLoadingCache && !cacheStats ? 'Loading...' : 'View Cache Stats'}
                        </button>

                        {/* Cache Stats Display */}
                        {cacheStats && (
                          <div className="mx-4 mt-1 p-2 bg-[var(--bg-primary)] rounded text-xs space-y-1">
                            <div className="flex justify-between">
                              <span className="text-[var(--text-muted)]">Keys:</span>
                              <span className="text-[var(--text-primary)]">{cacheStats.totalKeys}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[var(--text-muted)]">Hits:</span>
                              <span className="text-[var(--success)]">{cacheStats.hits}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[var(--text-muted)]">Misses:</span>
                              <span className="text-[var(--danger)]">{cacheStats.misses}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[var(--text-muted)]">Hit Rate:</span>
                              <span className="text-[var(--accent)]">{cacheStats.hitRate}</span>
                            </div>
                            {cacheStats.categories && Object.keys(cacheStats.categories).length > 0 && (
                              <div className="pt-1 border-t border-[var(--glass-border)]">
                                <span className="text-[var(--text-muted)]">By Category:</span>
                                {Object.entries(cacheStats.categories).map(([cat, count]) => (
                                  <div key={cat} className="flex justify-between pl-2">
                                    <span className="text-[var(--text-muted)]">{cat}</span>
                                    <span className="text-[var(--text-primary)]">{count}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Flush All */}
                        <button
                          onClick={handleFlushCache}
                          disabled={isLoadingCache}
                          className="w-full text-left px-4 py-2 text-sm text-[var(--danger)] hover:bg-[var(--bg-tertiary)] transition-colors disabled:opacity-50"
                        >
                          Flush Entire Cache
                        </button>

                        {/* Flush by Prefix */}
                        <div className="px-4 py-2 flex items-center space-x-2">
                          <input
                            type="text"
                            value={flushPrefix}
                            onChange={(e) => setFlushPrefix(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleFlushByPrefix()}
                            placeholder="Prefix (e.g. fixtures)"
                            className="flex-1 bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs px-2 py-1.5 rounded border border-[var(--glass-border)] focus:border-[var(--accent)] focus:outline-none"
                          />
                          <button
                            onClick={handleFlushByPrefix}
                            disabled={isLoadingCache || !flushPrefix.trim()}
                            className="text-xs px-2 py-1.5 bg-[var(--danger-muted)] text-[var(--danger)] rounded hover:opacity-80 transition-colors disabled:opacity-50"
                          >
                            Flush
                          </button>
                        </div>

                        {/* Cache Message */}
                        {cacheMessage && (
                          <div className={`mx-4 mt-1 p-2 rounded text-xs ${
                            cacheMessage.type === 'success'
                              ? 'bg-[var(--success-muted)] text-[var(--success)]'
                              : 'bg-[var(--danger-muted)] text-[var(--danger)]'
                          }`}>
                            {cacheMessage.text}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <button
                  onClick={handleLogout}
                  className="text-sm bg-[var(--bg-tertiary)] text-[var(--text-primary)] px-3 py-1.5 rounded hover:bg-[var(--bg-tertiary)] hover:opacity-80 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm text-[var(--text-secondary)] hover:text-[var(--accent-hover)] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm bg-[var(--accent)] text-white px-3 py-1.5 rounded hover:bg-[var(--accent-hover)] transition-colors font-semibold"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button - Visible only on mobile */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden btn-ghost p-2 rounded-md transition-colors"
            aria-label="Toggle menu"
          >
            <AppIcon
              name={isMobileMenuOpen ? 'close' : 'menu'}
              size="lg"
              className="text-[var(--text-primary)]"
            />
          </button>
        </div>
      </div>

      {/* ============================================ */}
      {/* MOBILE MENU - Slides down when open */}
      {/* ============================================ */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass fixed inset-y-0 right-0 w-64 z-50 p-4 overflow-y-auto">
          <div className="space-y-3">
            {/* Close button at top of mobile panel */}
            <div className="flex justify-end mb-2">
              <button
                onClick={closeMobileMenu}
                className="btn-ghost p-2 rounded-md"
                aria-label="Close menu"
              >
                <AppIcon name="close" size="lg" className="text-[var(--text-primary)]" />
              </button>
            </div>

            {/* User Info (authenticated only) */}
            {isAuthenticated && (
              <div className="pb-3 border-b border-[var(--glass-border)]">
                <Link
                  to="/settings"
                  onClick={closeMobileMenu}
                  className="flex items-center text-sm text-[var(--text-muted)] hover:text-[var(--accent-hover)]"
                >
                  <AppIcon name="settings" size="sm" className="mr-2 text-[var(--text-muted)]" />
                  {user?.email}
                </Link>
              </div>
            )}

            {/* Main Navigation Links - Always visible */}
            <Link
              to="/fixtures"
              onClick={closeMobileMenu}
              className="flex items-center py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors"
            >
              <AppIcon name="calendar" size="md" className="mr-3 text-[var(--text-muted)]" />
              Fixtures
            </Link>
            <Link
              to="/teams"
              onClick={closeMobileMenu}
              className="flex items-center py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors"
            >
              <AppIcon name="team" size="md" className="mr-3 text-[var(--text-muted)]" />
              Teams
            </Link>
            <Link
              to="/competitions"
              onClick={closeMobileMenu}
              className="flex items-center py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors"
            >
              <AppIcon name="trophy" size="md" className="mr-3 text-[var(--text-muted)]" />
              Competitions
            </Link>
            {isAuthenticated && (
              <Link
                to="/notes"
                onClick={closeMobileMenu}
                className="flex items-center py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors"
              >
                <AppIcon name="notes" size="md" className="mr-3 text-[var(--text-muted)]" />
                Notes
              </Link>
            )}

            {/* More Section - Always visible */}
            <div className="border-t border-[var(--glass-border)] pt-3">
              <span className="text-xs text-[var(--text-muted)] uppercase tracking-wide">More</span>
            </div>

            <Link
              to="/model-performance"
              onClick={closeMobileMenu}
              className="flex items-center py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors"
            >
              <AppIcon name="stats" size="md" className="mr-3 text-[var(--text-muted)]" />
              Model Performance
            </Link>
            <Link
              to="/model-architecture"
              onClick={closeMobileMenu}
              className="flex items-center py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors"
            >
              <AppIcon name="brain" size="md" className="mr-3 text-[var(--text-muted)]" />
              Model Architecture
            </Link>

            {/* Admin Section (admin only) */}
            {isAuthenticated && user?.isAdmin && (
              <>
                <div className="border-t border-[var(--glass-border)] pt-3">
                  <span className="text-xs text-[var(--accent)] uppercase tracking-wide">Admin</span>
                </div>

                {/* Sync Types */}
                <button
                  onClick={handleSyncTypes}
                  disabled={isSyncing}
                  className="flex items-center w-full py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors disabled:opacity-50"
                >
                  <AppIcon name="sync" size="md" className={`mr-3 text-[var(--text-muted)] ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? 'Syncing...' : 'Sync SportsMonks Types'}
                </button>
                {syncMessage && (
                  <div className={`p-2 rounded text-xs ${
                    syncMessage.type === 'success'
                      ? 'bg-[var(--success-muted)] text-[var(--success)]'
                      : 'bg-[var(--danger-muted)] text-[var(--danger)]'
                  }`}>
                    {syncMessage.text}
                  </div>
                )}

                {/* Cache Management */}
                <div className="mt-2 mb-1">
                  <span className="text-xs text-[var(--text-muted)] uppercase tracking-wide">Cache</span>
                </div>

                {/* View Stats */}
                <button
                  onClick={handleViewCacheStats}
                  disabled={isLoadingCache}
                  className="flex items-center w-full py-2 text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors disabled:opacity-50"
                >
                  <AppIcon name="stats" size="md" className="mr-3 text-[var(--text-muted)]" />
                  {isLoadingCache && !cacheStats ? 'Loading...' : 'View Cache Stats'}
                </button>

                {/* Cache Stats Display */}
                {cacheStats && (
                  <div className="p-3 bg-[var(--bg-secondary)] rounded text-xs space-y-1 mb-2">
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Keys:</span>
                      <span className="text-[var(--text-primary)]">{cacheStats.totalKeys}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Hits:</span>
                      <span className="text-[var(--success)]">{cacheStats.hits}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Misses:</span>
                      <span className="text-[var(--danger)]">{cacheStats.misses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--text-muted)]">Hit Rate:</span>
                      <span className="text-[var(--accent)]">{cacheStats.hitRate}</span>
                    </div>
                    {cacheStats.categories && Object.keys(cacheStats.categories).length > 0 && (
                      <div className="pt-1 border-t border-[var(--glass-border)]">
                        <span className="text-[var(--text-muted)]">By Category:</span>
                        {Object.entries(cacheStats.categories).map(([cat, count]) => (
                          <div key={cat} className="flex justify-between pl-2">
                            <span className="text-[var(--text-muted)]">{cat}</span>
                            <span className="text-[var(--text-primary)]">{count}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Flush All */}
                <button
                  onClick={handleFlushCache}
                  disabled={isLoadingCache}
                  className="flex items-center w-full py-2 text-[var(--danger)] hover:opacity-80 transition-colors disabled:opacity-50"
                >
                  <AppIcon name="close" size="md" className="mr-3 text-[var(--danger)]" />
                  Flush Entire Cache
                </button>

                {/* Flush by Prefix */}
                <div className="flex items-center space-x-2 py-2">
                  <input
                    type="text"
                    value={flushPrefix}
                    onChange={(e) => setFlushPrefix(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleFlushByPrefix()}
                    placeholder="Prefix (e.g. fixtures)"
                    className="flex-1 bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm px-3 py-2 rounded border border-[var(--glass-border)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <button
                    onClick={handleFlushByPrefix}
                    disabled={isLoadingCache || !flushPrefix.trim()}
                    className="text-sm px-3 py-2 bg-[var(--danger-muted)] text-[var(--danger)] rounded hover:opacity-80 transition-colors disabled:opacity-50"
                  >
                    Flush
                  </button>
                </div>

                {/* Cache Message */}
                {cacheMessage && (
                  <div className={`p-2 rounded text-xs ${
                    cacheMessage.type === 'success'
                      ? 'bg-[var(--success-muted)] text-[var(--success)]'
                      : 'bg-[var(--danger-muted)] text-[var(--danger)]'
                  }`}>
                    {cacheMessage.text}
                  </div>
                )}
              </>
            )}

            {/* Theme Toggle in Mobile Menu */}
            <div className="border-t border-[var(--glass-border)] pt-3">
              <button
                onClick={toggleTheme}
                className="flex items-center w-full py-2 btn-ghost rounded-lg px-2"
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? (
                  <AppIcon name="sun" size="md" className="mr-3 text-[var(--text-muted)]" />
                ) : (
                  <AppIcon name="moon" size="md" className="mr-3 text-[var(--text-muted)]" />
                )}
                <span className="text-[var(--text-primary)]">
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </span>
              </button>
            </div>

            {/* Auth Section */}
            <div className="border-t border-[var(--glass-border)] pt-3">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full py-2 text-[var(--danger)] hover:opacity-80 transition-colors"
                >
                  <AppIcon name="arrow-right" size="md" className="mr-3 text-[var(--danger)]" />
                  Logout
                </button>
              ) : (
                <div className="space-y-3">
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="block py-3 text-center text-[var(--text-primary)] hover:text-[var(--accent-hover)] transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="block py-3 text-center bg-[var(--accent)] text-white rounded-md font-semibold hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
