import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import OrdersList from './components/OrdersList';
import OrderDetail from './components/OrderDetail';
import Customers from './components/Customers';
import Settings from './components/Settings';
import Login from './components/Login';
import './styles/admin.css';

const AdminApp = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('admin_token'));
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const handleLogin = (token) => {
    localStorage.setItem('admin_token', token);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setIsLoggedIn(false);
  };

  const handleViewOrder = (orderId) => {
    setSelectedOrderId(orderId);
    setCurrentPage('orderDetail');
  };

  const handleBackToOrders = () => {
    setSelectedOrderId(null);
    setCurrentPage('orders');
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onViewOrder={handleViewOrder} />;
      case 'orders':
        return <OrdersList onViewOrder={handleViewOrder} />;
      case 'orderDetail':
        return <OrderDetail orderId={selectedOrderId} onBack={handleBackToOrders} />;
      case 'customers':
        return <Customers />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onViewOrder={handleViewOrder} />;
    }
  };

  return (
    <div className="admin-app">
      <Sidebar 
        currentPage={currentPage} 
        onNavigate={setCurrentPage} 
        onLogout={handleLogout}
      />
      <main className="admin-main">
        {renderPage()}
      </main>
    </div>
  );
};

export default AdminApp;
