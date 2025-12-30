import React, { useState, useEffect } from 'react';
import { Search, Mail, ShoppingCart, DollarSign } from 'lucide-react';
import { adminAPI } from '../services/adminAPI';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      // TODO: Replace with actual API call
      // const data = await adminAPI.getCustomers();
      
      // Demo data
      setTimeout(() => {
        setCustomers([
          {
            id: 1,
            name: 'Ali Rezaei',
            email: 'ali@email.com',
            totalOrders: 5,
            totalSpent: 645,
            lastOrder: '2024-12-27T10:00:00Z',
            status: 'active'
          },
          {
            id: 2,
            name: 'Max Müller',
            email: 'max@email.com',
            totalOrders: 3,
            totalSpent: 297,
            lastOrder: '2024-12-26T14:30:00Z',
            status: 'active'
          },
          {
            id: 3,
            name: 'Sara Ahmed',
            email: 'sara@email.com',
            totalOrders: 8,
            totalSpent: 1192,
            lastOrder: '2024-12-25T09:15:00Z',
            status: 'active'
          },
          {
            id: 4,
            name: 'John Smith',
            email: 'john@email.com',
            totalOrders: 2,
            totalSpent: 298,
            lastOrder: '2024-12-24T16:45:00Z',
            status: 'active'
          },
          {
            id: 5,
            name: 'Emma Wilson',
            email: 'emma@email.com',
            totalOrders: 1,
            totalSpent: 119,
            lastOrder: '2024-12-23T11:20:00Z',
            status: 'new'
          },
          {
            id: 6,
            name: 'Michael Brown',
            email: 'michael@email.com',
            totalOrders: 4,
            totalSpent: 556,
            lastOrder: '2024-12-22T08:00:00Z',
            status: 'active'
          },
          {
            id: 7,
            name: 'Sophie Chen',
            email: 'sophie@email.com',
            totalOrders: 12,
            totalSpent: 2388,
            lastOrder: '2024-12-21T15:30:00Z',
            status: 'vip'
          },
          {
            id: 8,
            name: 'David Kim',
            email: 'david@email.com',
            totalOrders: 6,
            totalSpent: 834,
            lastOrder: '2024-12-20T12:00:00Z',
            status: 'active'
          }
        ]);
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      new: { label: 'New', class: 'status-new' },
      active: { label: 'Active', class: 'status-active' },
      vip: { label: 'VIP', class: 'status-vip' }
    };
    const statusConfig = config[status] || config.active;
    return <span className={`customer-badge ${statusConfig.class}`}>{statusConfig.label}</span>;
  };

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <span>Loading customers...</span>
      </div>
    );
  }

  return (
    <div className="customers-page">
      <div className="page-header">
        <h1>Customers</h1>
        <p>Manage your customer base</p>
      </div>

      {/* Search */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="customer-stats">
        <div className="mini-stat">
          <span className="mini-stat-value">{customers.length}</span>
          <span className="mini-stat-label">Total Customers</span>
        </div>
        <div className="mini-stat">
          <span className="mini-stat-value">
            {customers.filter(c => c.status === 'vip').length}
          </span>
          <span className="mini-stat-label">VIP Customers</span>
        </div>
        <div className="mini-stat">
          <span className="mini-stat-value">
            ${customers.reduce((sum, c) => sum + c.totalSpent, 0).toLocaleString()}
          </span>
          <span className="mini-stat-label">Total Revenue</span>
        </div>
      </div>

      {/* Customers Table */}
      <div className="card">
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Status</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Last Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No customers found
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-cell">
                        <div className="customer-avatar">
                          {customer.name.charAt(0)}
                        </div>
                        <div>
                          <span className="customer-name">{customer.name}</span>
                          <span className="customer-email">{customer.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>{getStatusBadge(customer.status)}</td>
                    <td>
                      <div className="stat-cell">
                        <ShoppingCart size={16} />
                        {customer.totalOrders}
                      </div>
                    </td>
                    <td>
                      <div className="stat-cell">
                        <DollarSign size={16} />
                        <strong>${customer.totalSpent}</strong>
                      </div>
                    </td>
                    <td>{formatDate(customer.lastOrder)}</td>
                    <td>
                      <button className="btn-icon" title="Send Email">
                        <Mail size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>Showing {filteredCustomers.length} of {customers.length} customers</span>
        </div>
      </div>
    </div>
  );
};

export default Customers;
