const API_URL = 'https://cutify.ch/wp-json/cutify/v1/admin';

const getToken = () => localStorage.getItem('admin_token');

const headers = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
});

export const adminAPI = {
  // Auth
  async login(email, password) {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }
    
    return response.json();
  },

  // Dashboard
  async getStats() {
    const response = await fetch(`${API_URL}/stats`, {
      headers: headers()
    });
    
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  // Orders
  async getOrders(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await fetch(`${API_URL}/orders?${params}`, {
      headers: headers()
    });
    
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  },

  async getOrder(orderId) {
    const response = await fetch(`${API_URL}/orders/${orderId}`, {
      headers: headers()
    });
    
    if (!response.ok) throw new Error('Failed to fetch order');
    return response.json();
  },

  async updateOrder(orderId, data) {
    const response = await fetch(`${API_URL}/orders/${orderId}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(data)
    });
    
    if (!response.ok) throw new Error('Failed to update order');
    return response.json();
  },

  async uploadFinalVideo(orderId, file) {
    const formData = new FormData();
    formData.append('video', file);
    
    const response = await fetch(`${API_URL}/orders/${orderId}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getToken()}`
      },
      body: formData
    });
    
    if (!response.ok) throw new Error('Failed to upload video');
    return response.json();
  },

  async sendMessage(orderId, message) {
    const response = await fetch(`${API_URL}/orders/${orderId}/message`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ message })
    });
    
    if (!response.ok) throw new Error('Failed to send message');
    return response.json();
  },

  async editMessage(orderId, messageId, message) {
    const response = await fetch(`${API_URL}/orders/${orderId}/message/${messageId}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({ message })
    });
    
    if (!response.ok) throw new Error('Failed to edit message');
    return response.json();
  },

  async deleteMessage(orderId, messageId) {
    const response = await fetch(`${API_URL}/orders/${orderId}/message/${messageId}`, {
      method: 'DELETE',
      headers: headers()
    });
    
    if (!response.ok) throw new Error('Failed to delete message');
    return response.json();
  },

  // Customers
  async getCustomers() {
    const response = await fetch(`${API_URL}/customers`, {
      headers: headers()
    });
    
    if (!response.ok) throw new Error('Failed to fetch customers');
    return response.json();
  },

  // Settings
  async getSettings() {
    const response = await fetch(`${API_URL}/settings`, {
      headers: headers()
    });
    
    if (!response.ok) throw new Error('Failed to fetch settings');
    return response.json();
  },

  async updateSettings(settings) {
    const response = await fetch(`${API_URL}/settings`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(settings)
    });
    
    if (!response.ok) throw new Error('Failed to update settings');
    return response.json();
  }
};
