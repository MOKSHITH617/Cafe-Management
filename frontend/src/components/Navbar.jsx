import React from 'react';

export default function Navbar({ currentView, onViewChange, cartCount, onCartToggle, isAdminMode, onAdminModeToggle, currentUser, onSignInClick, onLogout }) {
  return (
    <header className="glass-header">
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '70px' }}>
        
        {/* Logo / Branding */}
        <div 
          onClick={() => onViewChange('home')} 
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <line x1="6" y1="2" x2="6" y2="4" />
            <line x1="10" y1="2" x2="10" y2="4" />
            <line x1="14" y1="2" x2="14" y2="4" />
          </svg>
          <span style={{ fontSize: '1.4rem', fontWeight: '700', letterSpacing: '0.05em', fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>
            AURA <span style={{ color: 'var(--primary)', fontWeight: '300' }}>CAFE</span>
          </span>
        </div>

        {/* Navigation items */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          {!isAdminMode ? (
            <>
              <button 
                className={`btn btn-secondary ${currentView === 'home' ? 'active' : ''}`}
                onClick={() => onViewChange('home')}
                style={{ 
                  border: 'none', 
                  backgroundColor: 'transparent',
                  color: currentView === 'home' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: currentView === 'home' ? '600' : '400',
                  padding: '8px 12px'
                }}
              >
                Home
              </button>
              <button 
                className={`btn btn-secondary ${currentView === 'menu' ? 'active' : ''}`}
                onClick={() => onViewChange('menu')}
                style={{ 
                  border: 'none', 
                  backgroundColor: 'transparent',
                  color: currentView === 'menu' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: currentView === 'menu' ? '600' : '400',
                  padding: '8px 12px'
                }}
              >
                Menu
              </button>
              {currentUser && (
                <button 
                  className={`btn btn-secondary ${currentView === 'track-orders' ? 'active' : ''}`}
                  onClick={() => onViewChange('track-orders')}
                  style={{ 
                    border: 'none', 
                    backgroundColor: 'transparent',
                    color: currentView === 'track-orders' ? 'var(--primary)' : 'var(--text-secondary)',
                    fontWeight: currentView === 'track-orders' ? '600' : '400',
                    padding: '8px 12px'
                  }}
                >
                  Track Orders
                </button>
              )}
            </>
          ) : (
            <>
              <button 
                className={`btn btn-secondary ${currentView === 'admin-dashboard' ? 'active' : ''}`}
                onClick={() => onViewChange('admin-dashboard')}
                style={{ 
                  border: 'none', 
                  backgroundColor: 'transparent',
                  color: currentView === 'admin-dashboard' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: currentView === 'admin-dashboard' ? '600' : '400',
                  padding: '8px 12px'
                }}
              >
                Dashboard
              </button>
              <button 
                className={`btn btn-secondary ${currentView === 'admin-menu' ? 'active' : ''}`}
                onClick={() => onViewChange('admin-menu')}
                style={{ 
                  border: 'none', 
                  backgroundColor: 'transparent',
                  color: currentView === 'admin-menu' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: currentView === 'admin-menu' ? '600' : '400',
                  padding: '8px 12px'
                }}
              >
                Manage Menu
              </button>
              <button 
                className={`btn btn-secondary ${currentView === 'admin-orders' ? 'active' : ''}`}
                onClick={() => onViewChange('admin-orders')}
                style={{ 
                  border: 'none', 
                  backgroundColor: 'transparent',
                  color: currentView === 'admin-orders' ? 'var(--primary)' : 'var(--text-secondary)',
                  fontWeight: currentView === 'admin-orders' ? '600' : '400',
                  padding: '8px 12px'
                }}
              >
                Manage Orders
              </button>
            </>
          )}
        </nav>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Cart Icon (Customer view only) */}
          {!isAdminMode && (
            <button 
              className="btn btn-secondary" 
              onClick={onCartToggle}
              style={{ position: 'relative', padding: '10px 16px', borderRadius: '12px' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  backgroundColor: 'var(--primary)',
                  color: '#0d0d0e',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Auth controls for Customer view */}
          {!isAdminMode && (
            currentUser ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Hi, <strong style={{ color: 'var(--text-primary)' }}>{currentUser.name}</strong>
                </span>
                <button 
                  className="btn btn-secondary" 
                  onClick={onLogout}
                  style={{ padding: '8px 14px', fontSize: '0.8rem', borderRadius: '10px' }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-secondary" 
                onClick={onSignInClick}
                style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                Sign In
              </button>
            )
          )}

          {/* Admin Switch */}
          <button 
            className="btn btn-primary"
            onClick={onAdminModeToggle}
            style={{ 
              backgroundColor: isAdminMode ? 'rgba(255,255,255,0.08)' : 'var(--primary)', 
              color: isAdminMode ? 'var(--text-primary)' : '#0d0d0e',
              border: isAdminMode ? '1px solid var(--border-color)' : 'none',
              padding: '8px 16px', 
              fontSize: '0.85rem' 
            }}
          >
            {isAdminMode ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                Customer Portal
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Admin Panel
              </>
            )}
          </button>
        </div>

      </div>
    </header>
  );
}
