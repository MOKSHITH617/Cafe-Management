import React from 'react';

export default function AdminDashboard({ orders = [], menuItems = [], onViewChange }) {
  // Calculations
  const totalOrders = orders.length;
  
  const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);
  
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  
  const activeOrders = orders.filter(o => ['Pending', 'Preparing', 'Ready'].includes(o.status)).length;
  
  const pendingOrders = orders.filter(o => o.status === 'Pending').length;
  const preparingOrders = orders.filter(o => o.status === 'Preparing').length;
  const readyOrders = orders.filter(o => o.status === 'Ready').length;
  const deliveredOrders = orders.filter(o => o.status === 'Delivered').length;

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px 80px 24px' }}>
      
      {/* Title */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Dashboard Overview</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back. Here is your cafe's performance metrics for today.</p>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        {/* Stat 1: Revenue */}
        <div className="glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Total Revenue</span>
          <span style={{ fontSize: '2.2rem', fontWeight: '700', color: 'var(--primary)' }}>${totalRevenue.toFixed(2)}</span>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Lifetime sales value</div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" style={{ position: 'absolute', right: '24px', top: '24px', opacity: '0.3' }}>
            <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </div>

        {/* Stat 2: Orders */}
        <div className="glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Total Orders</span>
          <span style={{ fontSize: '2.2rem', fontWeight: '700' }}>{totalOrders}</span>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Received via customer portals</div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ position: 'absolute', right: '24px', top: '24px', opacity: '0.3' }}>
            <circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
        </div>

        {/* Stat 3: Average Order */}
        <div className="glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Average Order Value</span>
          <span style={{ fontSize: '2.2rem', fontWeight: '700' }}>${averageOrderValue.toFixed(2)}</span>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Per ticket average</div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ position: 'absolute', right: '24px', top: '24px', opacity: '0.3' }}>
            <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
          </svg>
        </div>

        {/* Stat 4: Active Orders */}
        <div className="glass glow-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Active In Kitchen</span>
          <span style={{ fontSize: '2.2rem', fontWeight: '700', color: '#f97316' }}>{activeOrders}</span>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Pending prep or packaging</div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2" style={{ position: 'absolute', right: '24px', top: '24px', opacity: '0.3' }}>
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
      </div>

      {/* Second Row: Detailed Order States & Menu Summary */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '30px'
      }}>
        {/* Order status tracking breakdown */}
        <div className="glass" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '24px', fontFamily: 'var(--font-serif)' }}>Order Pipeline Breakdown</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Pending */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--status-pending)' }} />
                  Pending Review
                </span>
                <span style={{ fontWeight: '600' }}>{pendingOrders} orders</span>
              </div>
              <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${totalOrders > 0 ? (pendingOrders / totalOrders) * 100 : 0}%`, height: '100%', backgroundColor: 'var(--status-pending)' }} />
              </div>
            </div>

            {/* Preparing */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--status-preparing)' }} />
                  In Preparation
                </span>
                <span style={{ fontWeight: '600' }}>{preparingOrders} orders</span>
              </div>
              <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${totalOrders > 0 ? (preparingOrders / totalOrders) * 100 : 0}%`, height: '100%', backgroundColor: 'var(--status-preparing)' }} />
              </div>
            </div>

            {/* Ready */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--status-ready)' }} />
                  Ready for Pickup
                </span>
                <span style={{ fontWeight: '600' }}>{readyOrders} orders</span>
              </div>
              <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${totalOrders > 0 ? (readyOrders / totalOrders) * 100 : 0}%`, height: '100%', backgroundColor: 'var(--status-ready)' }} />
              </div>
            </div>

            {/* Delivered */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--status-delivered)' }} />
                  Delivered / Completed
                </span>
                <span style={{ fontWeight: '600' }}>{deliveredOrders} orders</span>
              </div>
              <div style={{ width: '100%', height: '6px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${totalOrders > 0 ? (deliveredOrders / totalOrders) * 100 : 0}%`, height: '100%', backgroundColor: 'var(--status-delivered)' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Menu Summary card */}
        <div className="glass" style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '14px', fontFamily: 'var(--font-serif)' }}>Menu Configuration</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
              You have currently configured <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{menuItems.length} products</span> across various drink and food categories.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Coffee & Tea</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--primary)' }}>
                  {menuItems.filter(item => ['Coffee', 'Tea'].includes(item.category)).length} items
                </div>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Bakery & Savory</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>
                  {menuItems.filter(item => ['Bakery', 'Savory', 'Desserts'].includes(item.category)).length} items
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" style={{ flexGrow: 1 }} onClick={() => onViewChange('admin-menu')}>
              Go to Menu Manager
            </button>
            <button className="btn btn-secondary" style={{ flexGrow: 1 }} onClick={() => onViewChange('admin-orders')}>
              Go to Order Pipeline
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
