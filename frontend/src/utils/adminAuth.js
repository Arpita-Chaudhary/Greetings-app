import { clearAuth, getAuth, saveAuth } from './auth';

export function getAdminAuth() {
  const auth = getAuth();
  if (!auth || auth.role !== 'admin') {
    return null;
  }
  return auth;
}

export function saveAdminAuth(authData) {
  saveAuth(authData);
}

export function clearAdminAuth() {
  clearAuth();
}
