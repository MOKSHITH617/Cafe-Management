import React from 'react';

export default function Home({ onExploreMenu, featuredItems = [], onAddToCart }) {
  return (
    <div className="animate-fade-in" style={{ paddingBottom: '80px' }}>
      
      {/* Hero Section */}
      <section 
        className="glass glow-card"
        style={{
          margin: '40px auto',
          maxWidth: '1200px',
          padding: '80px 40px',
          background: 'linear-gradient(135deg, rgba(30, 20, 15, 0.75) 0%, rgba(15, 15, 17, 0.85) 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '24px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: '300px',
          height: '300px',
          backgroundColor: 'var(--primary)',
          filter: 'blur(150px)',
          opacity: '0.12',
          pointerEvents: 'none'
        }} />
        
        <span style={{ 
          fontSize: '0.85rem', 
          fontWeight: '600', 
          textTransform: 'uppercase', 
          letterSpacing: '0.2em', 
          color: 'var(--primary)' 
        }}>
          EST. 2026 • Artisanal Experience
        </span>
        
        <h1 style={{ 
          fontSize: '3.5rem', 
          lineHeight: '1.2', 
          fontFamily: 'var(--font-serif)', 
          maxWidth: '800px',
          fontWeight: '700'
        }}>
          Where Passion Meets <span style={{ color: 'var(--primary)', fontStyle: 'italic' }}>Perfection</span> In Every Cup
        </h1>
        
        <p style={{ 
          color: 'var(--text-secondary)', 
          maxWidth: '600px', 
          fontSize: '1.1rem',
          lineHeight: '1.7'
        }}>
          Indulge in our carefully selected single-origin espresso roasts, handcrafted teas, and delicious, oven-fresh artisan bakery items. Freshly prepared daily, just for you.
        </p>
        
        <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
          <button className="btn btn-primary" onClick={onExploreMenu}>
            Explore Live Menu
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>
      </section>

      {/* Info Sections: Opening Hours & Location */}
      <section className="container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        margin: '40px auto'
      }}>
        {/* Card 1: Hours */}
        <div className="glass" style={{ padding: '30px', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--primary)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>Opening Hours</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              <strong>Weekdays:</strong> 7:00 AM - 9:00 PM
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
              <strong>Weekends:</strong> 8:00 AM - 10:00 PM
            </p>
          </div>
        </div>

        {/* Card 2: Location */}
        <div className="glass" style={{ padding: '30px', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--primary)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
          <div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>Find Us</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              102 Coffee Boulevard, Aroma District
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '4px' }}>
              info@auracafe.com | +1 (555) 019-2834
            </p>
          </div>
        </div>

        {/* Card 3: Experience */}
        <div className="glass" style={{ padding: '30px', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--bg-tertiary)', color: 'var(--primary)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px', fontFamily: 'var(--font-serif)' }}>Order Online</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Browse menu items, add to cart, and order dynamically from your table or on the go.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Items Section */}
      {featuredItems.length > 0 && (
        <section className="container" style={{ marginTop: '60px' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Chef's Weekly Specials</h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--primary)', margin: '0 auto' }}></div>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '30px'
          }}>
            {featuredItems.slice(0, 3).map((item) => (
              <div 
                key={item._id} 
                className="glass" 
                style={{ 
                  overflow: 'hidden', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  height: '100%',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{ height: '200px', overflow: 'hidden', position: 'relative' }}>
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }} 
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  />
                  <span className="badge badge-pending" style={{ position: 'absolute', top: '15px', right: '15px', backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', color: 'var(--primary)' }}>
                    {item.category}
                  </span>
                </div>
                
                <div style={{ padding: '24px', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '10px' }}>
                      <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-sans)', fontWeight: '600' }}>{item.name}</h3>
                      <span style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '1.2rem' }}>
                        ${item.price.toFixed(2)}
                      </span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px', lineHeight: '1.5' }}>
                      {item.description || 'Deliciously handcrafted using high quality local ingredients.'}
                    </p>
                  </div>
                  
                  <button 
                    className="btn btn-primary" 
                    onClick={() => onAddToCart(item)}
                    style={{ width: '100%' }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="8" cy="21" r="1" />
                      <circle cx="19" cy="21" r="1" />
                      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                    </svg>
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
