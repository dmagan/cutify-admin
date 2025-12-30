import React, { useState, useEffect } from 'react';
import { 
  ShoppingCart, 
  DollarSign, 
  Clock, 
  CheckCircle,
  TrendingUp,
  Eye
} from 'lucide-react';
import { adminAPI } from '../services/adminAPI';

const Dashboard = ({ onViewOrder }) => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalRevenue: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

const fetchDashboardData = async () => {
  try {
    const statsData = await adminAPI.getStats();
    const ordersData = await adminAPI.getOrders();
    
    setStats(statsData);
    setRecentOrders(ordersData.slice(0, 5));
    setLoading(false);
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error);
    setLoading(false);
  }
};
  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Pending', class: 'status-pending' },
      need_info: { label: 'Need Info', class: 'status-need-info' },
      in_progress: { label: 'In Progress', class: 'status-in-progress' },
      revision: { label: 'Revision', class: 'status-revision' },
      completed: { label: 'Completed', class: 'status-completed' },
      delivered: { label: 'Delivered', class: 'status-delivered' }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`status-badge ${config.class}`}>{config.label}</span>;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <span>Loading dashboard...</span>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's what's happening with your orders.</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <ShoppingCart size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.totalOrders}</span>
            <span className="stat-label">Total Orders</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon yellow">
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.pendingOrders}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.completedOrders}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">${stats.totalRevenue.toLocaleString()}</span>
            <span className="stat-label">Revenue</span>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="card-header">
          <h2>Recent Orders</h2>
          <button className="btn-text" onClick={() => onViewOrder && onViewOrder(null)}>
            View All →
          </button>
        </div>
        
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Videos</th>
                <th>Style</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
               <tr key={order.id} onClick={() => onViewOrder(order.id)} style={{ cursor: 'pointer' }}>
                  <td><strong>#{order.id}</strong></td>
                  <td>
                    <div className="customer-cell">
                      <span className="customer-name">{order.customer}</span>
                      <span className="customer-email">{order.email}</span>
                    </div>
                  </td>
                  <td>{order.videoCount}</td>
                  <td>{order.style}</td>
                  <td>{getStatusBadge(order.status)}</td>
                  <td><strong>${order.total}</strong></td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>
                    <button 
                      className="btn-icon"
                      onClick={() => onViewOrder(order.id)}
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
