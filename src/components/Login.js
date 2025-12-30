import React, { useState } from 'react';
import { Film, Mail, Lock, LogIn } from 'lucide-react';
import { adminAPI } from '../services/adminAPI';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // TODO: Replace with actual API call
      // const data = await adminAPI.login(email, password);
      // onLogin(data.token);
      
      // Demo login
      const response = await fetch('https://cutify.ch/wp-json/cutify/v1/admin/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ 
    email: email, 
    password: password 
  }),
});

const data = await response.json();

if (!response.ok) {
  throw new Error(data.message || 'Login failed');
}

if (!data.token) {
  throw new Error('No token received');
}

onLogin(data.token);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">
            <Film size={40} />
          </div>
          <h1>Cutify Admin</h1>
          <p>Sign in to manage your orders</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="login-error">{error}</div>}

          <div className="form-group">
            <label>Email</label>
            <div className="input-with-icon">
              <Mail size={20} />
              <input
                type="email"
                placeholder="admin@cutify.ch"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Lock size={20} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? (
              <div className="spinner-small"></div>
            ) : (
              <>
                <LogIn size={20} />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>Demo credentials: admin@cutify.ch / admin123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
