import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data.error || 'An error occurred';
      console.error('API Error:', message);
      return Promise.reject(new Error(message));
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.message);
      return Promise.reject(new Error('Network error. Please check your connection.'));
    } else {
      // Something else happened
      console.error('Error:', error.message);
      return Promise.reject(error);
    }
  }
);

// Weather API endpoints
export const weatherAPI = {
  // Get current weather by city
  getCurrentWeather: async (city, country = '') => {
    const response = await api.get('/weather/current', {
      params: { city, country },
    });
    return response.data;
  },

  // Get weather by coordinates
  getWeatherByCoordinates: async (lat, lon) => {
    const response = await api.get('/weather/coordinates', {
      params: { lat, lon },
    });
    return response.data;
  },

  // Get forecast
  getForecast: async (city, country = '') => {
    const response = await api.get('/weather/forecast', {
      params: { city, country },
    });
    return response.data;
  },

  // Get historical data
  getHistoricalData: async (city, days = 7) => {
    const response = await api.get('/weather/history', {
      params: { city, days },
    });
    return response.data;
  },

  // Compare weather
  compareWeather: async (cities) => {
    const response = await api.post('/weather/compare', { cities });
    return response.data;
  },

  // Get all cities weather with comfort index rankings
  getAllCitiesWeather: async () => {
    const response = await api.get('/weather/all-cities');
    return response.data;
  },

  // Get cache debug info
  getCacheDebug: async () => {
    const response = await api.get('/weather/cache/debug');
    return response.data;
  },

  // Flush cache
  flushCache: async () => {
    const response = await api.post('/weather/cache/flush');
    return response.data;
  },
};

// Analytics API endpoints
export const analyticsAPI = {
  // Get comfort analytics
  getComfortAnalytics: async (city, days = 7) => {
    const response = await api.get('/analytics/comfort', {
      params: { city, days },
    });
    return response.data;
  },

  // Get user statistics
  getUserStatistics: async (days = 30) => {
    const response = await api.get('/analytics/user/statistics', {
      params: { days },
    });
    return response.data;
  },

  // Get global insights
  getGlobalInsights: async (days = 7) => {
    const response = await api.get('/analytics/global', {
      params: { days },
    });
    return response.data;
  },
};

// Helper function to set auth token
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('auth_token', token);
  } else {
    localStorage.removeItem('auth_token');
  }
};

export default api;
