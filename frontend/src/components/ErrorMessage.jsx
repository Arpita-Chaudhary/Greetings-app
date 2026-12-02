import { AlertCircle, RefreshCw } from 'lucide-react';
import './ErrorMessage.css';

function ErrorMessage({
  title = 'Unable to load data',
  message = 'Something went wrong while connecting to the server.',
  onRetry,
}) {
  return (
    <div className="error-state" role="alert">
      <div className="error-icon-badge" aria-hidden="true">
        <AlertCircle size={24} />
      </div>
      <h3 className="error-title">{title}</h3>
      <p className="error-text">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw size={16} /> Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
