import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Calendar, 
  Clock, 
  DollarSign,
  Film,
  Download,
  Upload,
  Send,
  Save,
  FileText,
  Sparkles,
  Package,
  X,
  CheckCircle,
  AlertCircle,
  Edit3,
  Trash2,
  Check
} from 'lucide-react';
import { adminAPI } from '../services/adminAPI';
import { useR2Upload } from '../services/useR2Upload';

const OrderDetail = ({ orderId, onBack }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [adminMessage, setAdminMessage] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null); // 'uploading', 'success', 'error'
  const [currentProgress, setCurrentProgress] = useState(0); // Local progress state
  
  // Message Edit/Delete States
  const [selectedMessage, setSelectedMessage] = useState(null); // For showing action menu
  const [editingMessage, setEditingMessage] = useState(null); // Message being edited
  const [editText, setEditText] = useState(''); // Edit text content
  const [deleteConfirm, setDeleteConfirm] = useState(null); // Message to delete

  // R2 Upload Hook
  const { 
    uploadDirect, 
    isUploading, 
    error: uploadError,
    cancelUpload,
    reset: resetUpload 
  } = useR2Upload();

  useEffect(() => {
    if (orderId) {
      fetchOrderDetail();
    }
  }, [orderId]);

const fetchOrderDetail = async () => {
  try {
    const data = await adminAPI.getOrder(orderId);
    setOrder(data);
    setStatus(data.status);
    setLoading(false);
  } catch (error) {
    console.error('Failed to fetch order:', error);
    setLoading(false);
  }
};

  const handleSave = async () => {
  setSaving(true);
  try {
    await adminAPI.updateOrder(orderId, { status });
    alert('Changes saved successfully!');
  } catch (error) {
    alert('Failed to save changes: ' + error.message);
  } finally {
    setSaving(false);
  }
};

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('video/')) {
      alert('Please select a video file only');
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      alert('File size must be less than 500MB');
      return;
    }

    setUploadedFile(file);
    setUploadStatus('uploading');
    setCurrentProgress(0);

    try {
      const result = await uploadDirect(file, {
        orderId: orderId,
        onProgress: (progress) => {
       //   console.log(`Upload progress: ${progress}%`);
          setCurrentProgress(progress);
        },
        onComplete: (data) => {
        //  console.log('Upload complete:', data);
        }
      });

      // Update order with new video URL
      await adminAPI.updateOrder(orderId, { 
        status,
        finalVideo: result.url 
      });

      setOrder(prev => ({ ...prev, finalVideo: result.url }));
      setUploadStatus('success');
      setCurrentProgress(100);
      
      // Reset after 3 seconds
      setTimeout(() => {
        setUploadStatus(null);
        setCurrentProgress(0);
      }, 3000);

    } catch (error) {
      console.error('Upload failed:', error);
      setUploadStatus('error');
      alert('Upload failed: ' + error.message);
    }
  };

  const handleCancelUpload = () => {
    if (uploadedFile) {
      const fileId = `${uploadedFile.name}-${Date.now()}`;
      cancelUpload(fileId);
    }
    setUploadedFile(null);
    setUploadStatus(null);
    setCurrentProgress(0);
    resetUpload();
  };

  const handleSendMessage = async () => {
  if (!adminMessage.trim()) return;
  
  try {
    await adminAPI.sendMessage(orderId, adminMessage);
    
    // اضافه کردن پیام به لیست
    setOrder(prev => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: Date.now(),
          from: 'admin',
          text: adminMessage,
          date: new Date().toISOString()
        }
      ]
    }));
    
    setAdminMessage('');
    alert('Message sent to customer!');
  } catch (error) {
    alert('Failed to send message: ' + error.message);
  }
};

  // Handle click on admin message
  const handleMessageClick = (msg) => {
    if (msg.from === 'admin') {
      setSelectedMessage(selectedMessage?.id === msg.id ? null : msg);
      setEditingMessage(null);
      setDeleteConfirm(null);
    }
  };

  // Start editing message
  const handleStartEdit = (msg) => {
    setEditingMessage(msg);
    setEditText(msg.text);
    setSelectedMessage(null);
  };

  // Save edited message
  const handleSaveEdit = async () => {
    if (!editText.trim() || !editingMessage) return;
    
    try {
      await adminAPI.editMessage(orderId, editingMessage.id, editText);
      
      setOrder(prev => ({
        ...prev,
        messages: prev.messages.map(msg =>
          msg.id === editingMessage.id
            ? { ...msg, text: editText, edited: true }
            : msg
        )
      }));
      
      setEditingMessage(null);
      setEditText('');
    } catch (error) {
      alert('Failed to edit message: ' + error.message);
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingMessage(null);
    setEditText('');
  };

  // Show delete confirmation
  const handleDeleteClick = (msg) => {
    setDeleteConfirm(msg);
    setSelectedMessage(null);
  };

  // Confirm delete message
  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      await adminAPI.deleteMessage(orderId, deleteConfirm.id);
      
      setOrder(prev => ({
        ...prev,
        messages: prev.messages.filter(msg => msg.id !== deleteConfirm.id)
      }));
      
      setDeleteConfirm(null);
    } catch (error) {
      alert('Failed to delete message: ' + error.message);
    }
  };

  // Cancel delete
  const handleCancelDelete = () => {
    setDeleteConfirm(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusOptions = () => [
    { value: 'pending', label: 'Pending' },
    { value: 'need_info', label: 'Need Info' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'revision', label: 'Revision' },
    { value: 'completed', label: 'Completed' },
    { value: 'delivered', label: 'Delivered' }
  ];

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <span>Loading order details...</span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="page-error">
        <p>Order not found</p>
        <button className="btn-primary" onClick={onBack}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="order-detail">
      {/* Header */}
      <div className="detail-header">
        <button className="btn-back" onClick={onBack}>
          <ArrowLeft size={20} />
          <span>Back to Orders</span>
        </button>
        <h1>Order #{order.id}</h1>
      </div>

      <div className="detail-grid">
        {/* Left Column */}
        <div className="detail-left">
          {/* Customer Info */}
          <div className="card">
            <h3 className="card-title">
              <User size={20} />
              Customer Information
            </h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Name</span>
                <span className="info-value">{order.customer.name}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Email</span>
                <span className="info-value">{order.customer.email}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Order Date</span>
                <span className="info-value">{formatDate(order.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Videos */}
          <div className="card">
            <h3 className="card-title">
              <Film size={20} />
              Videos ({order.videos.length})
            </h3>
            <div className="videos-list">
              {order.videos.map((video, index) => (
                <div key={video.id} className="video-item">
                  <div className="video-thumbnail">
                    <Film size={24} />
                  </div>
                  <div className="video-info">
                    <span className="video-name">{video.name}</span>
                    <span className="video-size">{video.size}</span>
                    {video.description && (
                      <p className="video-desc">{video.description}</p>
                    )}
                  </div>
                  <button className="btn-icon" title="Download">
                    <Download size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* General Description */}
          {order.generalDescription && (
            <div className="card">
              <h3 className="card-title">
                <FileText size={20} />
                General Description
              </h3>
              <p className="description-text">{order.generalDescription}</p>
            </div>
          )}

          {/* Messages */}
          <div className="card">
            <h3 className="card-title">
              <Send size={20} />
              Messages
            </h3>
            
            <div className="messages-list">
              {order.messages.length === 0 ? (
                <p className="no-messages">No messages yet</p>
              ) : (
                order.messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`message-item ${msg.from} ${msg.from === 'admin' ? 'clickable' : ''} ${selectedMessage?.id === msg.id ? 'selected' : ''}`}
                    onClick={() => handleMessageClick(msg)}
                  >
                    {/* Edit Mode */}
                    {editingMessage?.id === msg.id ? (
                      <div className="message-edit-mode" onClick={(e) => e.stopPropagation()}>
                        <textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={3}
                          autoFocus
                        />
                        <div className="edit-actions">
                          <button className="btn-edit-save" onClick={handleSaveEdit}>
                            <Check size={16} />
                            Save
                          </button>
                          <button className="btn-edit-cancel" onClick={handleCancelEdit}>
                            <X size={16} />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="message-header">
                          <span className="message-from">
                            {msg.from === 'admin' ? 'You' : order.customer.name}
                          </span>
                          <span className="message-date">
                            {formatDate(msg.date)}
                            {msg.edited && <span className="edited-badge">(edited)</span>}
                          </span>
                        </div>
                        <p className="message-text">{msg.text}</p>
                        
                        {/* Action Menu for Admin Messages */}
                        {selectedMessage?.id === msg.id && msg.from === 'admin' && (
                          <div className="message-actions" onClick={(e) => e.stopPropagation()}>
                            <button className="action-btn edit" onClick={() => handleStartEdit(msg)}>
                              <Edit3 size={16} />
                              Edit
                            </button>
                            <button className="action-btn delete" onClick={() => handleDeleteClick(msg)}>
                              <Trash2 size={16} />
                              Delete
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))
              )}
              
              {/* Delete Confirmation Modal */}
              {deleteConfirm && (
                <div className="delete-confirm-overlay" onClick={handleCancelDelete}>
                  <div className="delete-confirm-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="delete-confirm-icon">
                      <Trash2 size={24} />
                    </div>
                    <h4>Delete Message?</h4>
                    <p>This action cannot be undone.</p>
                    <div className="delete-confirm-actions">
                      <button className="btn-confirm-delete" onClick={handleConfirmDelete}>
                        Delete
                      </button>
                      <button className="btn-confirm-cancel" onClick={handleCancelDelete}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="message-input">
              <textarea
                placeholder="Type a message to customer..."
                value={adminMessage}
                onChange={(e) => setAdminMessage(e.target.value)}
                rows={3}
              />
              <button 
                className="btn-primary"
                onClick={handleSendMessage}
                disabled={!adminMessage.trim()}
              >
                <Send size={18} />
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="detail-right">
          {/* Order Summary */}
          <div className="card">
            <h3 className="card-title">
              <Package size={20} />
              Order Summary
            </h3>
            
            <div className="summary-list">
              <div className="summary-row">
                <span>Style</span>
                <strong>{order.style}</strong>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <strong>{order.delivery}</strong>
              </div>
              <div className="summary-row">
                <span>Base Price</span>
                <span>${order.basePrice}</span>
              </div>
              {order.deliveryPrice > 0 && (
                <div className="summary-row">
                  <span>Fast Delivery</span>
                  <span>+${order.deliveryPrice}</span>
                </div>
              )}
              {order.extras.map((extra) => (
                <div key={extra.id} className="summary-row">
                  <span>{extra.name}</span>
                  <span>+${extra.price}</span>
                </div>
              ))}
              <div className="summary-row total">
                <span>Total</span>
                <strong>${order.total}</strong>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="card">
            <h3 className="card-title">
              <Sparkles size={20} />
              Order Status
            </h3>
            
            <select 
              className="status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {getStatusOptions().map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Upload Final Video */}
          <div className="card">
            <h3 className="card-title">
              <Upload size={20} />
              Upload Final Video
            </h3>
            
            <div className="upload-area">
              {isUploading || uploadStatus === 'uploading' ? (
                <div className="upload-progress">
                  <div className="progress-info">
                    <Film size={24} />
                    <span className="file-name">{uploadedFile?.name}</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${currentProgress}%` }}
                    />
                  </div>
                  <div className="progress-footer">
                    <span className="progress-percent">
                      {currentProgress}%
                    </span>
                    <button 
                      className="btn-cancel"
                      onClick={handleCancelUpload}
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : uploadStatus === 'success' ? (
                <div className="upload-success">
                  <CheckCircle size={32} />
                  <span>Upload completed successfully!</span>
                </div>
              ) : uploadStatus === 'error' ? (
                <div className="upload-error">
                  <AlertCircle size={32} />
                  <span>Upload failed</span>
                  <button 
                    className="btn-text"
                    onClick={() => {
                      setUploadStatus(null);
                      setUploadedFile(null);
                    }}
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <label className="upload-label">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleFileUpload}
                    hidden
                  />
                  <Upload size={32} />
                  <span>Click to upload or drag & drop</span>
                  <span className="upload-hint">MP4, MOV up to 500MB</span>
                </label>
              )}
            </div>

            {order.finalVideo && (
              <div className="current-file">
                <span>Current: </span>
                <a href={order.finalVideo} target="_blank" rel="noopener noreferrer">
                  {order.finalVideo.split('/').pop()}
                </a>
                <a href={order.finalVideo} download className="btn-icon">
                  <Download size={18} />
                </a>
              </div>
            )}
          </div>

          {/* Save Button */}
          <button 
            className="btn-primary btn-save"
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
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
