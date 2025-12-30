/**
 * React Hook for uploading to R2 via WordPress API
 * For Cutify Admin Panel
 */

import { useState, useCallback, useRef } from 'react';

const WP_API_URL = process.env.REACT_APP_WP_API_URL || 'https://cutify.ch/wp-json';

export const useR2Upload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const xhrRef = useRef(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('admin_token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  const uploadDirect = useCallback((file, options = {}) => {
    const { orderId, onProgress, onComplete, onError } = options;

    return new Promise((resolve, reject) => {
      setIsUploading(true);
      setError(null);
      onProgress?.(0);

      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;

      const formData = new FormData();
      formData.append('file', file);
      if (orderId) formData.append('orderId', orderId);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress?.(progress);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            onProgress?.(100);
            
            const result = {
              success: true,
              key: response.file?.key,
              url: response.file?.url,
              name: file.name,
              size: file.size,
              type: file.type,
            };
            
            onComplete?.(result);
            setIsUploading(false);
            resolve(result);
          } catch (e) {
            const err = new Error('Invalid response from server');
            setError(err.message);
            onError?.(err);
            setIsUploading(false);
            reject(err);
          }
        } else {
          let errorMsg = 'Upload failed';
          try {
            const response = JSON.parse(xhr.responseText);
            errorMsg = response.message || errorMsg;
          } catch (e) {}
          
          const err = new Error(errorMsg);
          setError(err.message);
          onError?.(err);
          setIsUploading(false);
          reject(err);
        }
      };

      xhr.onerror = () => {
        const err = new Error('Network error');
        setError(err.message);
        onError?.(err);
        setIsUploading(false);
        reject(err);
      };

      xhr.onabort = () => {
        const err = new Error('Upload cancelled');
        err.name = 'AbortError';
        setIsUploading(false);
        reject(err);
      };

      xhr.open('POST', `${WP_API_URL}/cutify/v1/r2/upload`);
      
      const token = localStorage.getItem('admin_token');
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.send(formData);
    });
  }, []);

  const cancelUpload = useCallback(() => {
    if (xhrRef.current) {
      xhrRef.current.abort();
      xhrRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    setIsUploading(false);
    setError(null);
  }, []);

  return {
    uploadDirect,
    cancelUpload,
    reset,
    isUploading,
    error,
  };
};

export default useR2Upload;