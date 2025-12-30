import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Download } from 'lucide-react';
import { adminAPI } from '../services/adminAPI';

const OrdersList = ({ onViewOrder }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [styleFilter, setStyleFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

 const fetchOrders = async () => {
  try {
    const data = await adminAPI.getOrders();
    setOrders(data);
    setLoading(false);
  } catch (error) {
    console.error('Failed to fetch orders:', error);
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
      year: 'numeric'
    });
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toString().includes(searchTerm);
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesStyle = styleFilter === 'all' || order.style === styleFilter;
    
    return matchesSearch && matchesStatus && matchesStyle;
  });

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <span>Loading orders...</span>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="page-header">
        <h1>Orders</h1>
        <p>Manage all customer orders</p>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by customer, email or order ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={18} />
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="need_info">Need Info</option>
            <option value="in_progress">In Progress</option>
            <option value="revision">Revision</option>
            <option value="completed">Completed</option>
            <option value="delivered">Delivered</option>
          </select>

          <select 
            value={styleFilter} 
            onChange={(e) => setStyleFilter(e.target.value)}
          >
            <option value="all">All Styles</option>
            <option value="Viral">Viral</option>
            <option value="Minimal">Minimal</option>
            <option value="Luxury">Luxury</option>
            <option value="Alpha">Alpha</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Videos</th>
                <th>Style</th>
                <th>Delivery</th>
                <th>Status</th>
                <th>Total</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-state">
                    No orders found
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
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
                    <td>{order.delivery}</td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td><strong>${order.total}</strong></td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon"
                          onClick={() => onViewOrder(order.id)}
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination placeholder */}
        <div className="table-footer">
          <span>Showing {filteredOrders.length} of {orders.length} orders</span>
        </div>
      </div>
    </div>
  );
};

export default OrdersList;
