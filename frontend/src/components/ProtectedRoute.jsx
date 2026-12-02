import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { fetchUserProfile } from '../api/api';
import { clearAuth, getAuth } from '../utils/auth';
import LoadingSpinner from './LoadingSpinner';

function ProtectedRoute({ children }) {
  const storedAuth = getAuth();
  const [verifiedToken, setVerifiedToken] = useState(null);
  const [authFailed, setAuthFailed] = useState(false);

  useEffect(() => {
    if (!storedAuth?.token) {
      return undefined;
    }

    const controller = new AbortController();

    fetchUserProfile(storedAuth.token, controller.signal)
      .then((user) => {
        if (user?._id) {
          setVerifiedToken(storedAuth.token);
        } else {
          clearAuth();
          setAuthFailed(true);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          clearAuth();
          setAuthFailed(true);
        }
      });

    return () => controller.abort();
  }, [storedAuth?.token]);

  if (!storedAuth?.token || authFailed) {
    return <Navigate to="/login" replace />;
  }

  if (storedAuth.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  if (verifiedToken !== storedAuth.token) {
    return (
      <section className="section">
        <div className="container">
          <LoadingSpinner message="Loading your dashboard..." />
        </div>
      </section>
    );
  }

  return children;
}

export default ProtectedRoute;
