const API_URL = import.meta.env.VITE_API_URL || 'https://topobuv2.onrender.com';
export { API_URL };

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      "Backend serveriga ulanib bo'lmadi. Server ishga tushirilganiga ishonch hosil qiling (topobuv-backend, npm run dev)."
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // no JSON body — leave data as null
  }

  if (!res.ok) {
    throw Object.assign(new Error((data && data.error) || `Server xatosi (${res.status})`), { status: res.status });
  }
  return data;
}

export function signUp({ firstName, lastName, email, phone, password }) {
  return request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ firstName, lastName, email, phone, password }),
  });
}

export function googleSignIn(payload) {
  return request('/api/auth/google', { method:'POST', body: JSON.stringify(payload) });
}

export function signIn({ email, password }) {
  return request('/api/auth/signin', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function fetchMe(token) {
  return request('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function listUsers(token) {
  return request('/api/auth/users', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function logout(token) {
  return request('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {
    // logout is best-effort — even if this fails the frontend still clears
    // its local token, so the user is logged out on this device regardless.
  });
}

// ---------- Products ----------

export function listProducts() {
  return request('/api/products');
}

export function createProduct(token, payload) {
  return request('/api/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function updateProduct(token, id, payload) {
  return request(`/api/products/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(token, id) {
  return request(`/api/products/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

// ---------- Orders ----------

export function createOrder(token, items, details = {}) {
  return request('/api/orders', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ items, ...details }) });
}

export function listMyOrders(token) { return request('/api/orders/mine', { headers: { Authorization: `Bearer ${token}` } }); }
export function updateProfile(token, payload) { return request('/api/auth/profile', { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) }); }
export function changePassword(token, payload) { return request('/api/auth/password', { method:'PUT', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify(payload) }); }
export function addSavedCard(token, payload) { return request('/api/auth/cards', { method:'POST', headers:{Authorization:`Bearer ${token}`}, body:JSON.stringify(payload) }); }
export function removeSavedCard(token, id) { return request(`/api/auth/cards/${id}`, { method:'DELETE', headers:{Authorization:`Bearer ${token}`} }); }

export function listOrders(token) {
  return request('/api/orders', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updateOrderStatus(token, id, status) {
  return request(`/api/orders/${id}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
}

// ---------- Uploads ----------

// Builds an absolute URL for an image path the backend returned (e.g.
// "/uploads/xxxx.jpg"), since the backend runs on its own origin.
export function resolveImageUrl(path) {
  if (!path) return null;
  return path.startsWith('http') || path.startsWith('data:') ? path : `${API_URL}${path}`;
}

// Multipart upload — deliberately bypasses request()/JSON headers, since the
// browser must set its own multipart boundary header for FormData.
export async function uploadProductImage(token, file) {
  const form = new FormData();
  form.append('image', file);

  let res;
  try {
    res = await fetch(`${API_URL}/api/uploads`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
  } catch {
    throw new Error("Backend serveriga ulanib bo'lmadi.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // ignore
  }
  if (!res.ok) {
    throw new Error((data && data.error) || `Server xatosi (${res.status})`);
  }
  return data; // { url }
}

// ---------- Sozlamalar, promokod, kuzatish, sharhlar, AI ----------

const auth = (token) => ({ Authorization: `Bearer ${token}` });
const send = (method, path, body, token) => request(path, { method, headers: token ? auth(token) : {}, body: body === undefined ? undefined : JSON.stringify(body) });

export const getSettings = () => request('/api/settings');
export const saveSettings = (token, s) => send('PUT', '/api/settings', s, token);

export const checkPromo = (code) => send('POST', '/api/promo/check', { code });
export const listPromos = (token) => request('/api/promo', { headers: auth(token) });
export const createPromo = (token, p) => send('POST', '/api/promo', p, token);
export const updatePromo = (token, id, p) => send('PATCH', `/api/promo/${id}`, p, token);
export const deletePromo = (token, id) => send('DELETE', `/api/promo/${id}`, undefined, token);

export const trackOrder = (number, phone) => request(`/api/orders/track?number=${encodeURIComponent(number)}&phone=${encodeURIComponent(phone)}`);

export const listReviews = (productId) => request(`/api/reviews/product/${productId}`);
export const addReview = (token, productId, r) => send('POST', `/api/reviews/product/${productId}`, r, token);
export const listAllReviews = (token) => request('/api/reviews', { headers: auth(token) });
export const deleteReview = (token, id) => send('DELETE', `/api/reviews/${id}`, undefined, token);

export const setNotify = (token, productId, on) => send('PUT', `/api/auth/notify/${productId}`, { on }, token);

export const aiChat = (messages, lang) => send('POST', '/api/ai/chat', { messages, lang });
export const aiPhotoSearch = (image, mediaType, lang) => send('POST', '/api/ai/photo', { image, mediaType, lang });

// ---------- Balans ----------
export const getBalance = (token) => request('/api/balance', { headers: auth(token) });
export const createTopup = (token, p) => send('POST', '/api/balance/topups', p, token);
export const listTopups = (token) => request('/api/balance/topups', { headers: auth(token) });
export const getReceipt = (token, id) => request(`/api/balance/topups/${id}/receipt`, { headers: auth(token) });
export const decideTopup = (token, id, status) => send('PATCH', `/api/balance/topups/${id}`, { status }, token);
export const adjustBalance = (token, userId, delta) => send('POST', '/api/balance/adjust', { userId, delta }, token);
