import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const adminLogin = async (username, password) => {
  try {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Login failed' };
  }
};

export const verifyAdminToken = async () => {
  try {
    const response = await api.get('/auth/verify');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Token verification failed' };
  }
};

export const setupDefaultAdmin = async () => {
  try {
    const response = await api.post('/auth/setup');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Setup failed' };
  }
};

// ... (keep all other API functions the same)

export const createBooking = async (formData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/bookings/create`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create booking' };
  }
};

export const getBooking = async (bookingId) => {
  try {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch booking' };
  }
};

export const getAllBookings = async (params = {}) => {
  try {
    const response = await api.get('/bookings', { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch bookings' };
  }
};

export const createPaymentOrder = async (bookingId) => {
  try {
    const response = await api.post('/payments/create-order', { bookingId });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create payment order' };
  }
};

export const verifyPayment = async (paymentData) => {
  try {
    const response = await api.post('/payments/verify', paymentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to verify payment' };
  }
};

export const getPaymentStatus = async (bookingId) => {
  try {
    const response = await api.get(`/payments/status/${bookingId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch payment status' };
  }
};

export const verifyQRCode = async (qrData, action, day) => {
  try {
    const response = await api.post('/admin/verify-qr', { qrData, action, day });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to verify QR code' };
  }
};

export const getDashboardStats = async () => {
  try {
    const response = await api.get('/admin/stats');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch dashboard stats' };
  }
};

export const searchAttendees = async (query) => {
  try {
    const response = await api.get('/admin/search', { params: { query } });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to search attendees' };
  }
};

export const getRecentActivity = async () => {
  try {
    const response = await api.get('/admin/activity');
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch recent activity' };
  }
};

export default api;