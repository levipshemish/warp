import React from 'react';
import { Loader } from 'lucide-react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ size = 32, message = 'Loading...' }) => {
  return (
    <div className="loading-spinner-container">
      <div className="loading-spinner">
        <Loader size={size} className="spinner-icon" />
        <p className="loading-message">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;