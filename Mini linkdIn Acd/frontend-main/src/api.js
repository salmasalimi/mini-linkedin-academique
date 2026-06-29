import axios from 'axios';

export const BACKEND_URL = 'http://localhost:8083';

export const resolveMediaUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }
  const normalized = String(url).replace(/\\/g, '/');
  if (normalized.startsWith('/images/') || normalized.startsWith('images/') || normalized.startsWith('/assets/') || normalized.startsWith('assets/')) {
    return normalized.startsWith('/') ? normalized : `/${normalized}`;
  }
  const separator = normalized.startsWith('/') ? '' : '/';
  return `${BACKEND_URL}${separator}${normalized}`;
};

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
});

api.interceptors.request.use(
  (config) => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user && user.token) {
          config.headers.Authorization = `Bearer ${user.token}`;
        }
      } catch (e) {
        console.error("Token parsing error");
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Ne déconnecter que si c'est 401 (Non authentifié ou token expiré).
    // Une erreur 403 (Interdit) ne devrait pas vous déconnecter entièrement.
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
