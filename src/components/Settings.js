import React, { useState } from 'react';
import { Save, DollarSign, Clock, Palette, Package } from 'lucide-react';

const Settings = () => {
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    basePrice: 99,
    styles: [
      { id: 'viral', name: 'Viral', enabled: true },
      { id: 'luxury', name: 'Luxury', enabled: true },
      { id: 'minimal', name: 'Minimal', enabled: true },
      { id: 'alpha', name: 'Alpha', enabled: true }
    ],
    deliveryOptions: [
      { id: 'standard', name: 'Standard', time: '48h', price: 0 },
      { id: 'fast', name: 'Fast', time: '24h', price: 10 },
      { id: 'rush', name: 'Rush', time: '12h', price: 20 }
    ],
    extras: [
      { id: 'subtitles_basic', name: 'Subtitles Basic', price: 30, enabled: true },
      { id: 'subtitles_pro', name: 'Subtitles Pro', price: 50, enabled: true },
      { id: 'color_grading', name: 'Color Grading', price: 40, enabled: true },
      { id: 'music_license', name: 'Music License', price: 25, enabled: true }
    ]
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      // TODO: API call to save settings
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('Settings saved successfully!');
    } catch (error) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateBasePrice = (value) => {
    setSettings(prev => ({ ...prev, basePrice: parseInt(value) || 0 }));
  };

  const toggleStyle = (styleId) => {
    setSettings(prev => ({
      ...prev,
      styles: prev.styles.map(s => 
        s.id === styleId ? { ...s, enabled: !s.enabled } : s
      )
    }));
  };

  const updateDeliveryPrice = (deliveryId, price) => {
    setSettings(prev => ({
      ...prev,
      deliveryOptions: prev.deliveryOptions.map(d =>
        d.id === deliveryId ? { ...d, price: parseInt(price) || 0 } : d
      )
    }));
  };

  const updateExtraPrice = (extraId, price) => {
    setSettings(prev => ({
      ...prev,
      extras: prev.extras.map(e =>
        e.id === extraId ? { ...e, price: parseInt(price) || 0 } : e
      )
    }));
  };

  const toggleExtra = (extraId) => {
    setSettings(prev => ({
      ...prev,
      extras: prev.extras.map(e =>
        e.id === extraId ? { ...e, enabled: !e.enabled } : e
      )
    }));
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your pricing and options</p>
      </div>

      <div className="settings-grid">
        {/* Base Price */}
        <div className="card">
          <h3 className="card-title">
            <DollarSign size={20} />
            Base Price
          </h3>
          <div className="setting-item">
            <label>Price per video project</label>
            <div className="price-input">
              <span>$</span>
              <input
                type="number"
                value={settings.basePrice}
                onChange={(e) => updateBasePrice(e.target.value)}
                min="0"
              />
            </div>
          </div>
        </div>

        {/* Styles */}
        <div className="card">
          <h3 className="card-title">
            <Palette size={20} />
            Video Styles
          </h3>
          <div className="toggle-list">
            {settings.styles.map((style) => (
              <div key={style.id} className="toggle-item">
                <span>{style.name}</span>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={style.enabled}
                    onChange={() => toggleStyle(style.id)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Options */}
        <div className="card">
          <h3 className="card-title">
            <Clock size={20} />
            Delivery Options
          </h3>
          <div className="delivery-list">
            {settings.deliveryOptions.map((delivery) => (
              <div key={delivery.id} className="delivery-item">
                <div className="delivery-info">
                  <span className="delivery-name">{delivery.name}</span>
                  <span className="delivery-time">{delivery.time}</span>
                </div>
                <div className="price-input small">
                  <span>+$</span>
                  <input
                    type="number"
                    value={delivery.price}
                    onChange={(e) => updateDeliveryPrice(delivery.id, e.target.value)}
                    min="0"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Extras */}
        <div className="card">
          <h3 className="card-title">
            <Package size={20} />
            Extra Services
          </h3>
          <div className="extras-list">
            {settings.extras.map((extra) => (
              <div key={extra.id} className="extra-item">
                <div className="extra-left">
                  <label className="toggle small">
                    <input
                      type="checkbox"
                      checked={extra.enabled}
                      onChange={() => toggleExtra(extra.id)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                  <span className={!extra.enabled ? 'disabled' : ''}>
                    {extra.name}
                  </span>
                </div>
                <div className="price-input small">
                  <span>+$</span>
                  <input
                    type="number"
                    value={extra.price}
                    onChange={(e) => updateExtraPrice(extra.id, e.target.value)}
                    min="0"
                    disabled={!extra.enabled}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <button 
        className="btn-primary btn-save-settings"
        onClick={handleSave}
        disabled={saving}
      >
        {saving ? (
          <>
            <div className="spinner-small"></div>
            Saving...
          </>
        ) : (
          <>
            <Save size={20} />
            Save Settings
          </>
        )}
      </button>
    </div>
  );
};

export default Settings;
