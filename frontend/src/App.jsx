import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Menu from './components/Menu';
import Cart from './components/Cart';
import OrderConfirmation from './components/OrderConfirmation';
import AdminDashboard from './components/AdminDashboard';
import AdminMenu from './components/AdminMenu';
import AdminOrders from './components/AdminOrders';
import TrackOrders from './components/TrackOrders';
import AuthModal from './components/AuthModal';

function App() {
  const [currentView, setCurrentView] = useState('home'); // home, menu, order-confirmation, track-orders, admin-dashboard, admin-menu, admin-orders
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('aura_cafe_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('aura_cafe_token') || null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleAuthSuccess = (user, token) => {
    setCurrentUser(user);
    setAuthToken(token);
    localStorage.setItem('aura_cafe_user', JSON.stringify(user));
    localStorage.setItem('aura_cafe_token', token);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken(null);
    localStorage.removeItem('aura_cafe_user');
    localStorage.removeItem('aura_cafe_token');
    setCurrentView('home');
  };

  // Load menu items
  const fetchMenu = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/menu');
      if (response.ok) {
        const data = await response.json();
        setMenuItems(data);
      }
    } catch (err) {
      console.error('Error fetching menu:', err);
    }
  };

  // Load orders
  const fetchOrders = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/orders');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);
      await fetchMenu();
      await fetchOrders();
      setIsLoading(false);
    };
    initData();
  }, []);

  // Poll for new orders periodically if in admin mode
  useEffect(() => {
    if (!isAdminMode) return;
    
    // Fetch orders immediately
    fetchOrders();

    const interval = setInterval(() => {
      fetchOrders();
    }, 4000);

    return () => clearInterval(interval);
  }, [isAdminMode]);

  // Cart operations
  const handleAddToCart = (item) => {
    setCart((prevCart) => {
      const existing = prevCart.find((c) => c._id === item._id);
      if (existing) {
        return prevCart.map((c) => 
          c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
    // Open cart drawer immediately to provide visual feedback
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(id);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((c) => (c._id === id ? { ...c, quantity: newQty } : c))
    );
  };

  const handleRemoveItem = (id) => {
    setCart((prevCart) => prevCart.filter((c) => c._id !== id));
  };

  const handlePlaceOrder = (placedOrder) => {
    try {
      const stored = localStorage.getItem('aura_cafe_orders');
      const ordersList = stored ? JSON.parse(stored) : [];
      if (Array.isArray(ordersList)) {
        ordersList.unshift(placedOrder._id);
        localStorage.setItem('aura_cafe_orders', JSON.stringify(ordersList));
      } else {
        localStorage.setItem('aura_cafe_orders', JSON.stringify([placedOrder._id]));
      }
    } catch (err) {
      console.error('Error saving order to localStorage:', err);
    }
    setCurrentOrder(placedOrder);
    setCart([]);
    setIsCartOpen(false);
    setCurrentView('order-confirmation');
  };

  const handleAdminModeToggle = () => {
    if (isAdminMode) {
      setIsAdminMode(false);
      setCurrentView('home');
    } else {
      setIsAdminMode(true);
      setCurrentView('admin-dashboard');
    }
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
    // Refresh data on view changes
    if (view === 'menu' || view === 'home') {
      fetchMenu();
    }
    if (view.startsWith('admin-')) {
      fetchOrders();
      fetchMenu();
    }
  };

  const cartCount = cart.reduce((acc, c) => acc + c.quantity, 0);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        currentView={currentView} 
        onViewChange={handleViewChange} 
        cartCount={cartCount} 
        onCartToggle={() => setIsCartOpen(!isCartOpen)} 
        isAdminMode={isAdminMode} 
        onAdminModeToggle={handleAdminModeToggle} 
        currentUser={currentUser}
        onSignInClick={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      <main style={{ flexGrow: 1 }}>
        {isLoading ? (
          <div style={{
            display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', color: 'var(--text-secondary)'
          }}>
            <h3>Brewing your experience...</h3>
          </div>
        ) : (
          <>
            {currentView === 'home' && (
              <Home 
                onExploreMenu={() => handleViewChange('menu')} 
                featuredItems={menuItems} 
                onAddToCart={handleAddToCart} 
              />
            )}
            {currentView === 'menu' && (
              <Menu 
                items={menuItems} 
                onAddToCart={handleAddToCart} 
              />
            )}
            {currentView === 'order-confirmation' && (
              <OrderConfirmation 
                order={currentOrder} 
                onBackToMenu={() => handleViewChange('menu')} 
              />
            )}
            {currentView === 'track-orders' && (
              <TrackOrders 
                onBackToMenu={() => handleViewChange('menu')} 
                currentUser={currentUser}
                authToken={authToken}
              />
            )}
            {currentView === 'admin-dashboard' && (
              <AdminDashboard 
                orders={orders} 
                menuItems={menuItems} 
                onViewChange={handleViewChange} 
              />
            )}
            {currentView === 'admin-menu' && (
              <AdminMenu 
                items={menuItems} 
                onRefresh={fetchMenu} 
              />
            )}
            {currentView === 'admin-orders' && (
              <AdminOrders 
                orders={orders} 
                onStatusUpdate={fetchOrders} 
              />
            )}
          </>
        )}
      </main>

      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cart} 
        onUpdateQuantity={handleUpdateQuantity} 
        onRemoveItem={handleRemoveItem} 
        onPlaceOrder={handlePlaceOrder} 
        currentUser={currentUser}
        onRequireAuth={() => setIsAuthModalOpen(true)}
        authToken={authToken}
      />

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onAuthSuccess={handleAuthSuccess} 
      />
    </div>
  );
}

export default App;
