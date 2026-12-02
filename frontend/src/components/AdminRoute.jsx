import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { fetchUserProfile } from '../api/api';
import { clearAdminAuth, getAdminAuth } from '../utils/adminAuth';
import { getAuth } from '../utils/auth';
import LoadingSpinner from './LoadingSpinner';

function AdminRoute({ children }) {
  const anyAuth = getAuth();
  const storedAuth = getAdminAuth();
  const [verifiedToken, setVerifiedToken] = useState(null);
  const [authFailed, setAuthFailed] = useState(false);

  useEffect(() => {
    if (!storedAuth?.token) {
      return undefined;
    }

    const controller = new AbortController();

    fetchUserProfile(storedAuth.token, controller.signal)
      .then((user) => {
        if (user?.role === 'admin') {
          setVerifiedToken(storedAuth.token);
        } else {
          clearAdminAuth();
          setAuthFailed(true);
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          clearAdminAuth();
          setAuthFailed(true);
        }
      });

    return () => controller.abort();
  }, [storedAuth?.token]);

  if (anyAuth && anyAuth.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  if (!storedAuth?.token || authFailed) {
    return <Navigate to="/login" replace />;
  }

  if (verifiedToken !== storedAuth.token) {
    return (
      <section className="section">
        <div className="container">
          <LoadingSpinner message="Verifying admin session..." />
        </div>
      </section>
    );
  }

  return children;
}

export default AdminRoute;
