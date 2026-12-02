const AUTH_STORAGE_KEY = 'warmwishes_auth';
const LEGACY_ADMIN_KEY = 'warmwishes_admin_auth';

function notifyAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'));
  }
}

export function getAuth() {
  try {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_ADMIN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.role) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveAuth(authData) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
  if (authData?.role === 'admin') {
    localStorage.setItem(LEGACY_ADMIN_KEY, JSON.stringify(authData));
  } else {
    localStorage.removeItem(LEGACY_ADMIN_KEY);
  }
  notifyAuthChange();
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(LEGACY_ADMIN_KEY);
  notifyAuthChange();
}
