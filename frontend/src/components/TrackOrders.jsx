import React, { useState, useEffect } from 'react';

export default function TrackOrders({ onBackToMenu, currentUser, authToken }) {
  const [recentOrderIds, setRecentOrderIds] = useState([]);
  const [searchId, setSearchId] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [recentOrdersDetails, setRecentOrdersDetails] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [isPolling, setIsPolling] = useState(false);

  // Load order IDs from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('aura_cafe_orders');
    if (stored) {
      try {
        const ids = JSON.parse(stored);
        if (Array.isArray(ids)) {
          setRecentOrderIds(ids);
        }
      } catch (e) {
        console.error('Error parsing stored orders:', e);
      }
    }
  }, []);

  // Fetch details for all user orders if authenticated, otherwise fall back to localStorage
  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoadingList(true);
      try {
        if (authToken) {
          const res = await fetch('http://localhost:5000/api/orders/my-orders', {
            headers: { 'Authorization': `Bearer ${authToken}` }
          });
          if (res.ok) {
            const data = await res.json();
            setRecentOrdersDetails(data);
            return;
          }
        }

        if (recentOrderIds.length > 0) {
          const detailPromises = recentOrderIds.map(async (id) => {
            try {
              const res = await fetch(`http://localhost:5000/api/orders/${id}`);
              if (res.ok) return await res.json();
              return null;
            } catch {
              return null;
            }
          });
          const results = await Promise.all(detailPromises);
          setRecentOrdersDetails(results.filter(o => o !== null));
        } else {
          setRecentOrdersDetails([]);
        }
      } catch (err) {
        console.error('Error fetching recent orders details:', err);
      } finally {
        setIsLoadingList(false);
      }
    };

    fetchOrders();
  }, [recentOrderIds, authToken]);

  // Polling for selected order
  useEffect(() => {
    if (!selectedOrder || !isPolling) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/orders/${selectedOrder._id}`);
        if (res.ok) {
          const updated = await res.json();
          setSelectedOrder(updated);
          if (updated.status === 'Delivered') {
            setIsPolling(false);
          }
        }
      } catch (err) {
        console.error('Error polling order:', err);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [selectedOrder, isPolling]);

  // Handle searching an order by manual ID input
  const handleSearch = async (e) => {
    e.preventDefault();
    const id = searchId.trim();
    if (!id) return;
    
    setIsLoadingDetail(true);
    setDetailError('');
    setSelectedOrder(null);
    setIsPolling(false);

    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}`);
      if (!res.ok) {
        throw new Error('Order not found. Please verify the Order ID.');
      }
      const order = await res.json();
      setSelectedOrder(order);
      if (order.status !== 'Delivered') {
        setIsPolling(true);
      }
    } catch (err) {
      setDetailError(err.message || 'Failed to search order.');
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleSelectOrder = (order) => {
    setSelectedOrder(order);
    setDetailError('');
    if (order.status !== 'Delivered') {
      setIsPolling(true);
    } else {
      setIsPolling(false);
    }
  };

  const handleBackToList = () => {
    setSelectedOrder(null);
    setIsPolling(false);
    // Refresh the list status
    const stored = localStorage.getItem('aura_cafe_orders');
    if (stored) {
      try {
        setRecentOrderIds(JSON.parse(stored));
      } catch {}
    }
  };

  // Stepper steps
  const steps = ['Pending', 'Preparing', 'Ready', 'Delivered'];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'var(--status-pending)';
      case 'Preparing': return 'var(--status-preparing)';
      case 'Ready': return 'var(--status-ready)';
      case 'Delivered': return 'var(--status-delivered)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px 80px 24px', maxWidth: '800px' }}>
      
      {/* Search Order bar */}
      {!selectedOrder && (
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>Track Your Orders</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            Check the live preparation status of your coffee and meals.
          </p>

          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              className="input"
              placeholder="Enter 24-character Order ID (e.g. 64b1f4038...)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              style={{ flexGrow: 1 }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: '12px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              Track Order
            </button>
          </form>
          {detailError && (
            <div style={{ color: '#f87171', fontSize: '0.9rem', marginTop: '12px', paddingLeft: '8px' }}>
              ⚠️ {detailError}
            </div>
          )}
        </div>
      )}

      {/* Loading state for single lookup */}
      {isLoadingDetail && (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <h3 style={{ color: 'var(--primary)' }}>Fetching order tracker...</h3>
        </div>
      )}

      {/* Selected Order Detail View (Real-time Tracker) */}
      {selectedOrder && !isLoadingDetail && (
        <div className="animate-fade-in">
          {/* Header row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <button className="btn btn-secondary" onClick={handleBackToList} style={{ padding: '8px 16px', borderRadius: '10px' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
              </svg>
              Back to List
            </button>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Placed at: {new Date(selectedOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {/* Stepper block */}
          <div className="glass glow-card" style={{
            padding: '30px',
            background: 'linear-gradient(135deg, rgba(20, 20, 22, 0.85) 0%, rgba(26, 26, 30, 0.95) 100%)',
            marginBottom: '30px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h4 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Order Status</h4>
                <h2 style={{ fontSize: '2rem', marginTop: '4px', color: getStatusColor(selectedOrder.status) }}>
                  {selectedOrder.status}
                </h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <span className="badge badge-pending" style={{ textTransform: 'none', padding: '4px 12px', fontSize: '0.8rem', color: 'var(--primary)' }}>
                  ID: {selectedOrder._id}
                </span>
                {selectedOrder.diningType && (
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: '600', marginTop: '4px' }}>
                    {selectedOrder.diningType} {selectedOrder.diningType === 'Dine-In' ? `(Table #${selectedOrder.tableNumber})` : ''}
                  </span>
                )}
              </div>
            </div>

            {/* Stepper visual */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              position: 'relative',
              padding: '20px 10px 0 10px',
              marginTop: '40px'
            }}>
              {/* Line background */}
              <div style={{
                position: 'absolute',
                top: '38px',
                left: '30px',
                right: '30px',
                height: '4px',
                backgroundColor: 'var(--bg-tertiary)',
                zIndex: 1
              }} />

              {/* Line active highlight */}
              <div style={{
                position: 'absolute',
                top: '38px',
                left: '30px',
                width: `${(steps.indexOf(selectedOrder.status) / (steps.length - 1)) * 100 * 0.92}%`,
                height: '4px',
                backgroundColor: 'var(--primary)',
                zIndex: 2,
                transition: 'width 0.6s ease'
              }} />

              {steps.map((step, idx) => {
                const isCompleted = idx < steps.indexOf(selectedOrder.status) || (idx === steps.indexOf(selectedOrder.status) && selectedOrder.status === 'Delivered');
                const isActive = idx === steps.indexOf(selectedOrder.status) && selectedOrder.status !== 'Delivered';
                return (
                  <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 3, width: '70px' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: isCompleted ? 'var(--primary)' : isActive ? 'var(--bg-secondary)' : 'var(--bg-tertiary)',
                      border: isActive ? '2px solid var(--primary)' : isCompleted ? 'none' : '1px solid var(--border-color)',
                      color: isCompleted ? '#000' : isActive ? 'var(--primary)' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '700',
                      boxShadow: isActive ? '0 0 15px var(--primary-glow)' : 'none',
                      transition: 'all 0.3s ease'
                    }}>
                      {isCompleted ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <span style={{
                      marginTop: '10px',
                      fontSize: '0.8rem',
                      fontWeight: isActive ? '600' : '400',
                      color: isActive ? 'var(--primary)' : isCompleted ? 'var(--text-primary)' : 'var(--text-muted)'
                    }}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details list card */}
          <div className="glass" style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', fontFamily: 'var(--font-serif)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              Order Summary
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {selectedOrder.customerName && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', paddingBottom: '8px', borderBottom: '1px solid rgba(255, 255, 255, 0.02)' }}>
                  <span>Customer Name</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{selectedOrder.customerName}</span>
                </div>
              )}
              {selectedOrder.items.map((item, index) => (
                <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: '500' }}>{item.name}</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginLeft: '8px' }}>x{item.quantity}</span>
                  </div>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: '700',
                fontSize: '1.25rem',
                borderTop: '1px dashed var(--border-color)',
                paddingTop: '16px',
                marginTop: '8px'
              }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--primary)' }}>${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders List View */}
      {!selectedOrder && (
        <div>
          <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', fontFamily: 'var(--font-serif)' }}>Your Recent Orders</h3>
          
          {isLoadingList ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
              <h4>Loading your order details...</h4>
            </div>
          ) : recentOrdersDetails.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentOrdersDetails.map((order) => {
                const dateString = new Date(order.createdAt).toLocaleDateString() + ' ' + new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                return (
                  <div
                    key={order._id}
                    className="glass"
                    onClick={() => handleSelectOrder(order)}
                    style={{
                      padding: '20px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease, border-color 0.2s ease',
                      border: '1px solid var(--border-color)'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.borderColor = 'rgba(217, 119, 6, 0.3)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'var(--border-color)';
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: '600', fontSize: '1.05rem' }}>
                          Order #{order._id.substring(order._id.length - 6).toUpperCase()}
                        </span>
                        <span className={`badge`} style={{
                          color: getStatusColor(order.status),
                          backgroundColor: `${getStatusColor(order.status)}15`,
                          border: `1px solid ${getStatusColor(order.status)}30`
                        }}>
                          {order.status}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '12px', marginTop: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        <span>{dateString}</span>
                        <span>•</span>
                        <span>{order.diningType} {order.diningType === 'Dine-In' ? `(Table #${order.tableNumber})` : ''}</span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ display: 'block', fontSize: '1.15rem', fontWeight: '700', color: 'var(--primary)' }}>
                          ${order.totalAmount.toFixed(2)}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {order.items.reduce((acc, it) => acc + it.quantity, 0)} items
                        </span>
                      </div>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2.5">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass" style={{
              textAlign: 'center',
              padding: '60px 24px',
              color: 'var(--text-secondary)',
              border: '1px dashed var(--border-color)'
            }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              <h3>No recent orders found</h3>
              <p style={{ fontSize: '0.9rem', marginTop: '6px', color: 'var(--text-muted)' }}>
                Once you place an order via the Cart, it will be listed here for live tracking.
              </p>
              <button className="btn btn-primary" onClick={onBackToMenu} style={{ marginTop: '20px' }}>
                Go to Menu
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
