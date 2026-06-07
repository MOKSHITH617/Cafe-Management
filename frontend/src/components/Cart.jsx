import React, { useState, useEffect } from 'react';

export default function Cart({ isOpen, onClose, cartItems = [], onUpdateQuantity, onRemoveItem, onPlaceOrder, currentUser, onRequireAuth, authToken }) {
  const [customerName, setCustomerName] = useState('');
  const [diningType, setDiningType] = useState('Dine-In'); // Dine-In, Takeaway
  const [tableNumber, setTableNumber] = useState('');

  useEffect(() => {
    if (currentUser) {
      setCustomerName(currentUser.name);
    } else {
      setCustomerName('');
    }
  }, [currentUser]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const serviceCharge = diningType === 'Dine-In' ? subtotal * 0.05 : 0; // 5% service charge for dine-in
  const total = subtotal + serviceCharge;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (diningType === 'Dine-In' && !tableNumber.trim()) {
      setErrorMsg('Please specify your table number.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    
    // Map cart items to the database structure
    const orderItems = cartItems.map(item => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          items: orderItems,
          totalAmount: total,
          customerName: customerName.trim(),
          diningType: diningType,
          tableNumber: diningType === 'Dine-In' ? tableNumber.trim() : ''
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit order. Please try again.');
      }

      const placedOrder = await response.json();
      onPlaceOrder(placedOrder); // Success callback to clean cart & show order status
      setCustomerName('');
      setTableNumber('');
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 1000,
      display: 'flex',
      justifyContent: 'flex-end',
      animation: 'fadeIn 0.3s ease'
    }}>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)'
        }}
      />

      {/* Drawer */}
      <div className="glass animate-fade-in" style={{
        position: 'relative',
        width: '100%',
        maxWidth: '460px',
        height: '100%',
        backgroundColor: 'var(--bg-secondary)',
        borderLeft: '1px solid var(--border-color)',
        borderRadius: 0,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
        zIndex: 1001,
        padding: 0
      }}>
        
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '24px',
          borderBottom: '1px solid var(--border-color)'
        }}>
          <h2 style={{ fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            Your Order
          </h2>
          <button 
            onClick={onClose}
            style={{
              background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer',
              padding: '6px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Cart items list */}
        <div style={{ flexGrow: 1, overflowY: 'auto', padding: '24px' }}>
          {cartItems.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {cartItems.map((item) => (
                <div 
                  key={item._id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    paddingBottom: '20px',
                    borderBottom: '1px solid rgba(255,255,255,0.03)'
                  }}
                >
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '12px' }} 
                  />
                  <div style={{ flexGrow: 1 }}>
                    <h4 style={{ fontSize: '1rem', fontWeight: '500', fontFamily: 'var(--font-sans)', marginBottom: '4px' }}>{item.name}</h4>
                    <span style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.95rem' }}>
                      ${item.price.toFixed(2)}
                    </span>
                  </div>

                  {/* Quantity Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button 
                      onClick={() => onUpdateQuantity(item._id, item.quantity - 1)}
                      style={{
                        width: '28px', height: '28px', borderRadius: '8px', border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    >
                      -
                    </button>
                    <span style={{ fontSize: '0.95rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                    <button 
                      onClick={() => onUpdateQuantity(item._id, item.quantity + 1)}
                      style={{
                        width: '28px', height: '28px', borderRadius: '8px', border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-primary)', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}
                    >
                      +
                    </button>
                  </div>

                  {/* Delete Item */}
                  <button 
                    onClick={() => onRemoveItem(item._id)}
                    style={{
                      background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '6px'
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>

                </div>
              ))}
            </div>
          ) : (
            <div style={{
              height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              color: 'var(--text-secondary)', textAlign: 'center', gap: '12px'
            }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--text-muted)' }}>
                <circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
              <h3>Your cart is empty</h3>
              <p style={{ fontSize: '0.85rem' }}>Go to the menu page to select items.</p>
            </div>
          )}
        </div>

        {/* Checkout Section */}
        {cartItems.length > 0 && (
          <div style={{
            padding: '24px',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-tertiary)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            
            {/* Price Calculations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {diningType === 'Dine-In' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                  <span>Service Charge (5%)</span>
                  <span>${serviceCharge.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.2rem', marginTop: '4px', borderTop: '1px dashed var(--border-color)', paddingTop: '8px' }}>
                <span>Total Amount</span>
                <span style={{ color: 'var(--primary)' }}>${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Form or Authentication Callout */}
            {currentUser ? (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Your Name</label>
                  <input 
                    type="text" 
                    className="input" 
                    placeholder="e.g. John Doe"
                    value={customerName} 
                    onChange={(e) => setCustomerName(e.target.value)} 
                    style={{ width: '100%', padding: '10px' }}
                    required
                  />
                </div>

                {/* Service Type Selection */}
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Dining Option</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <button 
                      type="button" 
                      className={`btn ${diningType === 'Dine-In' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setDiningType('Dine-In')}
                      style={{ borderRadius: '10px', fontSize: '0.85rem', padding: '8px 12px' }}
                    >
                      Dine-In
                    </button>
                    <button 
                      type="button" 
                      className={`btn ${diningType === 'Takeaway' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setDiningType('Takeaway')}
                      style={{ borderRadius: '10px', fontSize: '0.85rem', padding: '8px 12px' }}
                    >
                      Takeaway
                    </button>
                  </div>
                </div>

                {/* Table selection (Dine-In only) */}
                {diningType === 'Dine-In' && (
                  <div>
                    <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Table Number</label>
                    <input 
                      type="number" 
                      className="input" 
                      placeholder="e.g. 5"
                      value={tableNumber} 
                      onChange={(e) => setTableNumber(e.target.value)} 
                      style={{ width: '100%', padding: '10px' }}
                      min="1"
                      required
                    />
                  </div>
                )}

                {errorMsg && (
                  <div style={{ color: '#f87171', fontSize: '0.85rem', marginTop: '4px' }}>
                    {errorMsg}
                  </div>
                )}

                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%', marginTop: '10px', padding: '12px' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <span>Processing Order...</span>
                  ) : (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      Confirm & Place Order
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'center', padding: '10px 0' }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  You are currently checking out as a guest. To place your order securely, please sign in or register an account.
                </p>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={onRequireAuth}
                  style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
                  </svg>
                  Sign In to Place Order
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
