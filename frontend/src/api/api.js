const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

async function apiRequest(endpoint, options = {}) {
  const { headers = {}, ...restOptions } = options;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    ...restOptions,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Public Fetch APIs
export async function fetchCategories(signal) {
  const result = await apiRequest('/categories', { signal });
  return result.data || [];
}

export async function fetchCards({ featured, trending, search, signal } = {}) {
  const params = new URLSearchParams();
  if (featured) params.set('featured', 'true');
  if (trending) params.set('trending', 'true');
  if (search && search.trim()) params.set('search', search.trim());

  const queryString = params.toString();
  const endpoint = queryString ? `/cards?${queryString}` : '/cards';
  const result = await apiRequest(endpoint, { signal });
  return result.data || [];
}

export async function fetchCardsByCategory(categorySlugOrId, signal) {
  const result = await apiRequest(
    `/cards/category/${encodeURIComponent(categorySlugOrId)}`,
    { signal }
  );
  return {
    category: result.category || null,
    cards: result.data || [],
  };
}

export async function fetchCardById(cardId, signal) {
  const result = await apiRequest(`/cards/${encodeURIComponent(cardId)}`, { signal });
  return result.data;
}

// Auth & Users APIs
export async function registerUser({ name, email, password }) {
  const result = await apiRequest('/users/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  return result.data;
}

export async function loginUser({ email, password }) {
  const result = await apiRequest('/users/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return result.data;
}

export async function fetchUserProfile(token, signal) {
  const result = await apiRequest('/users/profile', {
    headers: authHeaders(token),
    signal,
  });
  return result.data;
}

export async function fetchAllUsers(token, signal) {
  const result = await apiRequest('/users', {
    headers: authHeaders(token),
    signal,
  });
  return result.data || [];
}

// Admin Category CRUD APIs
export async function createCategory(categoryData, token) {
  const result = await apiRequest('/categories', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(categoryData),
  });
  return result.data;
}

export async function updateCategory(categoryId, categoryData, token) {
  const result = await apiRequest(`/categories/${encodeURIComponent(categoryId)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(categoryData),
  });
  return result.data;
}

export async function deleteCategory(categoryId, token) {
  const result = await apiRequest(`/categories/${encodeURIComponent(categoryId)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return result.data;
}

// Admin Greeting Card CRUD APIs
export async function createCard(cardData, token) {
  const result = await apiRequest('/cards', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(cardData),
  });
  return result.data;
}

export async function updateCard(cardId, cardData, token) {
  const result = await apiRequest(`/cards/${encodeURIComponent(cardId)}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(cardData),
  });
  return result.data;
}

export async function deleteCard(cardId, token) {
  const result = await apiRequest(`/cards/${encodeURIComponent(cardId)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return result.data;
}
