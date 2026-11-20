import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // ✅ Increased to 30 seconds
  withCredentials: true,
});

// ✅ Request interceptor - Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ Response interceptor - Handle errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Network error (no response from server)
    if (!error.response) {
      console.error('🌐 Network error - server unreachable');
      if (import.meta.env.PROD) {
        alert('Unable to connect to server. Please check your internet connection.');
      }
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    // Handle different error status codes
    switch (status) {
      case 401: {
        // Unauthorized - token expired or invalid
        console.error('🔑 Authentication error:', data?.error);
        const errorCode = data?.error;
        
        if (errorCode === 'TOKEN_EXPIRED' || errorCode === 'INVALID_TOKEN' || errorCode === 'USER_NOT_FOUND') {
          console.log('Clearing auth data and redirecting to login...');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          
          // Only redirect if not already on auth page
          if (!window.location.pathname.includes('/auth')) {
            window.location.href = '/auth';
          }
        }
        break;
      }

      case 403: {
        // Forbidden - account deactivated
        console.error('🚫 Access forbidden');
        if (data?.isActive === false) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          alert(data.message || 'Your account has been deactivated.');
          window.location.href = '/auth';
        }
        break;
      }

      case 429: {
        // Rate limit exceeded
        console.error('🚫 Rate limit exceeded');
        const retryAfter = data?.retryAfter || 15;
        alert(`Too many requests. Please wait ${retryAfter} minutes and try again.`);
        break;
      }

      case 500: {
        // Server error
        console.error('❌ Server error:', data?.message);
        if (import.meta.env.PROD) {
          alert('Something went wrong on our end. Please try again later.');
        }
        break;
      }

      case 503: {
        // Service unavailable - database down
        console.error('🔧 Service unavailable:', data?.error);
        alert('Service temporarily unavailable. Please try again in a moment.');
        break;
      }

      default:
        console.error(`❌ Error ${status}:`, data?.message || data?.error);
    }

    // Timeout error
    if (error.code === 'ECONNABORTED') {
      console.error('⏱️ Request timeout');
      alert('Request timed out. Please try again.');
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleAuth: (credential) => api.post('/auth/google', { credential }),
  getMe: () => api.get('/auth/me'),
};

// Posts API
export const postsAPI = {
  getAllPosts: (params) => api.get('/posts', { params }),
  getTrendingPosts: (limit = 5) => api.get('/posts/trending', { params: { limit } }),
  getPostBySlug: (slug) => api.get(`/posts/${slug}`),
  getPostById: (id) => api.get(`/posts/id/${id}`),
  createPost: (data) => api.post('/posts', data),
  updatePost: (id, data) => api.put(`/posts/${id}`, data),
  deletePost: (id) => api.delete(`/posts/${id}`),
  starPost: (id) => api.post(`/posts/${id}/star`),
};

// Users API
export const usersAPI = {
  getUserProfile: (username) => api.get(`/users/${username}`),
  getUserByUsername: (username) => api.get(`/users/${username}`),
  updateProfile: (data) => api.put('/users/profile', data),
  followUser: (id) => api.post(`/users/${id}/follow`),
  getUserPosts: (userId, params) => api.get(`/users/${userId}/posts`, { params }),
  getFollowing: (userId) => api.get(`/users/${userId}/following`),
};

// Bookmarks API
export const bookmarksAPI = {
  getBookmarks: () => api.get('/bookmarks'),
  toggleBookmark: (postId) => api.post(`/bookmarks/${postId}`),
  deleteBookmark: (id) => api.delete(`/bookmarks/${id}`),
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserActive: (id) => api.put(`/admin/users/${id}/toggle-active`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getPosts: (params) => api.get('/admin/posts', { params }),
  deletePost: (id) => api.delete(`/admin/posts/${id}`),
  togglePostPublish: (id) => api.put(`/admin/posts/${id}/toggle-publish`),
};

export default api;
