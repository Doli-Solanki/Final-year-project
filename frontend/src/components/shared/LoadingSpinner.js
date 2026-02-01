import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const spinnerSize = size === 'sm' ? 'spinner-border-sm' : '';
  
  return (
    <div className="loading-spinner">
      <div className="text-center">
        <Spinner animation="border" role="status" className={`text-primary ${spinnerSize}`}>
          <span className="visually-hidden">{text}</span>
        </Spinner>
        {text && <div className="mt-2 text-muted">{text}</div>}
      </div>
    </div>
  );
};

export default LoadingSpinner;