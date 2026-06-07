import React, { useEffect, useState } from 'react';

export default function OrderConfirmation({ order, onBackToMenu }) {
  const [currentOrder, setCurrentOrder] = useState(order);
  const [isPolling, setIsPolling] = useState(true);

  useEffect(() => {
    if (!order || !order._id || !isPolling) return;

    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/orders/${order._id}`);
        if (response.ok) {
          const updatedOrder = await response.json();
          setCurrentOrder(updatedOrder);
          if (updatedOrder.status === 'Delivered') {
            setIsPolling(false);
          }
        }
      } catch (err) {
        console.error('Error polling order status:', err);
      }
    }, 4000); // poll every 4 seconds

    return () => clearInterval(pollInterval);
  }, [order, isPolling]);

  if (!currentOrder) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>No order found.</h2>
        <button className="btn btn-primary" onClick={onBackToMenu} style={{ marginTop: '20px' }}>
          Back to Menu
        </button>
      </div>
    );
  }

  const { _id, items = [], totalAmount, status, createdAt } = currentOrder;

  // Status mapping to steps
  const steps = ['Pending', 'Preparing', 'Ready', 'Delivered'];
  const currentStepIndex = steps.indexOf(status);

  return (
    <div className="container animate-fade-in" style={{ padding: '60px 24px 80px 24px', maxWidth: '800px' }}>
      
      {/* Title block */}
      <div className="glass glow-card" style={{
        padding: '40px',
        textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(20, 20, 22, 0.8) 0%, rgba(26, 26, 30, 0.9) 100%)',
        marginBottom: '40px'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          color: '#10b981',
          marginBottom: '20px'
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Order Placed Successfully!</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Thank you for dining with Aura Cafe. Your order has been sent to the kitchen.
        </p>
        <div style={{
          display: 'inline-block',
          backgroundColor: 'var(--bg-tertiary)',
          padding: '8px 16px',
          borderRadius: '8px',
          fontSize: '0.9rem',
          marginTop: '16px',
          color: 'var(--text-muted)'
        }}>
          Order ID: <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{_id}</span>
        </div>
      </div>

      {/* Real-time Status Tracker */}
      <div className="glass" style={{ padding: '40px', marginBottom: '40px' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '30px', fontFamily: 'var(--font-serif)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Order Status</span>
          {isPolling && (
            <span style={{ fontSize: '0.8rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="badge badge-pending" style={{ padding: '2px 8px', textTransform: 'none' }}>Live tracking...</span>
            </span>
          )}
        </h3>

        {/* Steps display */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          position: 'relative',
          padding: '0 20px'
        }}>
          {/* Connector bar background */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '40px',
            right: '40px',
            height: '4px',
            backgroundColor: 'var(--bg-tertiary)',
            zIndex: 1
          }} />

          {/* Connector bar active highlight */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '40px',
            width: `${(currentStepIndex / (steps.length - 1)) * 100 * 0.9}%`,
            height: '4px',
            backgroundColor: 'var(--primary)',
            zIndex: 2,
            transition: 'width 0.5s ease'
          }} />

          {steps.map((step, idx) => {
            const isCompleted = idx < currentStepIndex || (idx === currentStepIndex && status === 'Delivered');
            const isActive = idx === currentStepIndex && status !== 'Delivered';
            
            return (
              <div 
                key={step} 
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  zIndex: 3,
                  position: 'relative',
                  width: '60px'
                }}
              >
                {/* Step node */}
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: isCompleted ? 'var(--primary)' : isActive ? 'var(--bg-secondary)' : 'var(--bg-tertiary)',
                  border: isActive ? '2px solid var(--primary)' : isCompleted ? 'none' : '1px solid var(--border-color)',
                  color: isCompleted ? '#000' : isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '0.95rem',
                  boxShadow: isActive ? '0 0 15px var(--primary-glow)' : 'none',
                  transition: 'all 0.3s ease'
                }}>
                  {isCompleted ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    idx + 1
                  )}
                </div>
                {/* Step label */}
                <span style={{
                  marginTop: '12px',
                  fontSize: '0.85rem',
                  fontWeight: isActive ? '600' : '400',
                  color: isActive ? 'var(--primary)' : isCompleted ? 'var(--text-primary)' : 'var(--text-muted)',
                  whiteSpace: 'nowrap'
                }}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Summary details */}
      <div className="glass" style={{ padding: '30px' }}>
        <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', fontFamily: 'var(--font-serif)', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
          Summary details
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {items.map((item, index) => (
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
            fontSize: '1.15rem',
            borderTop: '1px dashed var(--border-color)',
            paddingTop: '16px',
            marginTop: '8px'
          }}>
            <span>Total Paid</span>
            <span style={{ color: 'var(--primary)' }}>${totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '30px' }}>
          <button className="btn btn-secondary" onClick={onBackToMenu}>
            Back to Menu
          </button>
        </div>
      </div>

    </div>
  );
}
