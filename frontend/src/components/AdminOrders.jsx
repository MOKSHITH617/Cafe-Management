import React, { useState } from 'react';

export default function AdminOrders({ orders = [], onStatusUpdate }) {
  const [filterStatus, setFilterStatus] = useState('All'); // All, Pending, Preparing, Ready, Delivered

  const statuses = ['All', 'Pending', 'Preparing', 'Ready', 'Delivered'];

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Failed to update order status');
      }

      onStatusUpdate(); // reload parents state
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'Pending': return 'badge-pending';
      case 'Preparing': return 'badge-preparing';
      case 'Ready': return 'badge-ready';
      case 'Delivered': return 'badge-delivered';
      default: return 'badge-pending';
    }
  };

  const filteredOrders = orders.filter((o) => {
    return filterStatus === 'All' || o.status === filterStatus;
  });

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px 80px 24px' }}>
      
      {/* Header */}
      <div style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Order Management</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Track active table/takeaway orders and update fulfillment statuses.</p>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap',
        marginBottom: '30px',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '16px'
      }}>
        {statuses.map((s) => (
          <button
            key={s}
            className={`category-pill ${filterStatus === s ? 'active' : ''}`}
            onClick={() => setFilterStatus(s)}
          >
            {s}
            {s !== 'All' && (
              <span style={{ 
                marginLeft: '8px', 
                fontSize: '0.75rem', 
                backgroundColor: filterStatus === s ? 'rgba(0,0,0,0.2)' : 'var(--bg-tertiary)', 
                color: filterStatus === s ? 'var(--text-primary)' : 'var(--text-secondary)',
                padding: '2px 6px',
                borderRadius: '6px'
              }}>
                {orders.filter(o => o.status === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Orders Pipeline List */}
      {filteredOrders.length > 0 ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          {filteredOrders.map((order) => {
            const formattedDate = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + new Date(order.createdAt).toLocaleDateString();
            
            return (
              <div 
                key={order._id} 
                className="glass" 
                style={{ 
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px'
                }}
              >
                
                {/* Order Top Bar: ID, Date, status badge */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  borderBottom: '1px solid rgba(255,255,255,0.03)',
                  paddingBottom: '16px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '1.05rem', fontWeight: '600' }}>Order #{order._id.substring(order._id.length - 6).toUpperCase()}</span>
                    <span className={`badge ${getStatusBadgeClass(order.status)}`}>{order.status}</span>
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{formattedDate}</span>
                </div>

                {/* Customer and Dining Details */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.01)',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  border: '1px solid rgba(255, 255, 255, 0.03)'
                }}>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Customer: </span>
                    <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{order.customerName || 'Guest'}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className="badge" style={{
                      backgroundColor: order.diningType === 'Takeaway' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(217, 119, 6, 0.1)',
                      color: order.diningType === 'Takeaway' ? '#10b981' : 'var(--primary)',
                      border: `1px solid ${order.diningType === 'Takeaway' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(217, 119, 6, 0.15)'}`,
                      textTransform: 'none'
                    }}>
                      {order.diningType || 'Dine-In'}
                    </span>
                    {order.diningType !== 'Takeaway' && order.tableNumber && (
                      <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                        Table #{order.tableNumber}
                      </span>
                    )}
                  </div>
                </div>

                {/* Items & Total */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '24px',
                  alignItems: 'start'
                }}>
                  {/* Items list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h5 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '600', textTransform: 'uppercase' }}>Items</h5>
                    {order.items.map((item, index) => (
                      <div key={index} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                        <span>
                          {item.name} <span style={{ color: 'var(--text-muted)' }}>x {item.quantity}</span>
                        </span>
                        <span style={{ color: 'var(--text-secondary)' }}>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Pricing info and Actions */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '100%',
                    gap: '16px',
                    paddingLeft: '24px',
                    borderLeft: '1px solid rgba(255,255,255,0.03)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Amount</span>
                      <span style={{ color: 'var(--primary)', fontSize: '1.3rem', fontWeight: '700' }}>${order.totalAmount.toFixed(2)}</span>
                    </div>

                    {/* Action Buttons for pipeline state changes */}
                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                      {order.status === 'Pending' && (
                        <button 
                          className="btn btn-primary" 
                          style={{ flexGrow: 1, padding: '8px 16px', fontSize: '0.85rem' }}
                          onClick={() => handleStatusChange(order._id, 'Preparing')}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                          Start Preparing
                        </button>
                      )}

                      {order.status === 'Preparing' && (
                        <button 
                          className="btn btn-primary" 
                          style={{ flexGrow: 1, padding: '8px 16px', fontSize: '0.85rem', backgroundColor: '#10b981', color: '#000' }}
                          onClick={() => handleStatusChange(order._id, 'Ready')}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          Mark as Ready
                        </button>
                      )}

                      {order.status === 'Ready' && (
                        <button 
                          className="btn btn-primary" 
                          style={{ flexGrow: 1, padding: '8px 16px', fontSize: '0.85rem', backgroundColor: '#6b7280', color: '#fff' }}
                          onClick={() => handleStatusChange(order._id, 'Delivered')}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                            <polyline points="9 17 9 7 15 12 9 17" />
                          </svg>
                          Mark as Delivered
                        </button>
                      )}

                      {order.status === 'Delivered' && (
                        <div style={{ 
                          color: '#10b981', 
                          fontSize: '0.85rem', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '6px', 
                          fontWeight: '600',
                          padding: '8px 0'
                        }}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                          Order Completed
                        </div>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: 'var(--text-secondary)'
        }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <h3>No orders in this state.</h3>
          <p style={{ fontSize: '0.9rem', marginTop: '6px' }}>Incoming customer orders will appear here automatically.</p>
        </div>
      )}

    </div>
  );
}
