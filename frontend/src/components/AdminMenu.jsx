import React, { useState } from 'react';

export default function AdminMenu({ items = [], onRefresh }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null); // null means adding a new item
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: 'Coffee',
    image: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const categories = ['Coffee', 'Tea', 'Bakery', 'Savory', 'Desserts'];

  const openAddModal = () => {
    setEditItem(null);
    setFormData({
      name: '',
      price: '',
      category: 'Coffee',
      image: '',
      description: ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditItem(item);
    setFormData({
      name: item.name,
      price: item.price.toString(),
      category: item.category,
      image: item.image,
      description: item.description || ''
    });
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, price, category, image, description } = formData;
    
    if (!name.trim() || !price.trim() || !category || !image.trim()) {
      setErrorMsg('Please fill out all required fields.');
      return;
    }

    if (isNaN(Number(price)) || Number(price) <= 0) {
      setErrorMsg('Price must be a valid positive number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    const url = editItem 
      ? `http://localhost:5000/api/menu/${editItem._id}` 
      : 'http://localhost:5000/api/menu';
    
    const method = editItem ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          price: Number(price),
          category,
          image,
          description
        })
      });

      if (!response.ok) {
        throw new Error('Failed to save menu item.');
      }

      await onRefresh(); // reload parent menu state
      setIsModalOpen(false);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const response = await fetch(`http://localhost:5000/api/menu/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete item.');
      }

      onRefresh();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px 80px 24px' }}>
      
      {/* Header and Add button */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px'
      }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Menu Management</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Add, edit, or delete items currently active in the customer catalog.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Menu Item
        </button>
      </div>

      {/* Items List Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px'
      }}>
        {items.map((item) => (
          <div key={item._id} className="glass" style={{ display: 'flex', gap: '16px', padding: '16px', alignItems: 'center' }}>
            <img 
              src={item.image} 
              alt={item.name} 
              style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '12px' }} 
            />
            
            <div style={{ flexGrow: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span className="badge badge-pending" style={{ fontSize: '0.65rem' }}>{item.category}</span>
                <span style={{ color: 'var(--primary)', fontWeight: '600', fontSize: '0.9rem' }}>${item.price.toFixed(2)}</span>
              </div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: '500', fontFamily: 'var(--font-sans)', color: 'var(--text-primary)' }}>{item.name}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginTop: '4px', lineHeight: '1.4' }}>
                {item.description || 'No description provided.'}
              </p>
            </div>

            {/* Item Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button 
                onClick={() => openEditModal(item)}
                style={{
                  background: 'none', border: '1px solid var(--border-color)', color: 'var(--text-primary)', cursor: 'pointer',
                  padding: '6px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              </button>
              
              <button 
                onClick={() => handleDelete(item._id)}
                style={{
                  background: 'none', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', cursor: 'pointer',
                  padding: '6px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 1100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'fadeIn 0.2s ease'
        }}>
          {/* Backdrop */}
          <div 
            onClick={() => setIsModalOpen(false)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0,0,0,0.65)',
              backdropFilter: 'blur(4px)'
            }}
          />

          {/* Dialog */}
          <div className="glass" style={{
            position: 'relative',
            width: '90%',
            maxWidth: '500px',
            backgroundColor: 'var(--bg-secondary)',
            padding: '30px',
            zIndex: 1101,
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-serif)' }}>
              {editItem ? 'Edit Menu Item' : 'Add New Menu Item'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Item Name *</label>
                <input 
                  type="text" 
                  name="name"
                  className="input" 
                  placeholder="e.g. Mocha Latte"
                  value={formData.name} 
                  onChange={handleInputChange} 
                  style={{ width: '100%' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Price ($) *</label>
                  <input 
                    type="text" 
                    name="price"
                    className="input" 
                    placeholder="e.g. 4.95"
                    value={formData.price} 
                    onChange={handleInputChange} 
                    style={{ width: '100%' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Category *</label>
                  <select 
                    name="category"
                    className="input" 
                    value={formData.category} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', backgroundColor: 'var(--bg-secondary)' }}
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Image URL *</label>
                <input 
                  type="url" 
                  name="image"
                  className="input" 
                  placeholder="https://example.com/image.jpg"
                  value={formData.image} 
                  onChange={handleInputChange} 
                  style={{ width: '100%' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Description</label>
                <textarea 
                  name="description"
                  className="input" 
                  placeholder="Describe this product..."
                  value={formData.description} 
                  onChange={handleInputChange} 
                  style={{ width: '100%', minHeight: '80px', resize: 'vertical' }}
                />
              </div>

              {errorMsg && (
                <div style={{ color: '#f87171', fontSize: '0.85rem' }}>
                  {errorMsg}
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
