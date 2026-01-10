import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Create an axios instance with auth token
 * @param {function} getAccessTokenSilently - Auth0 function to get access token
 * @returns {object} Configured axios instance
 */
export const createApiClient = (getAccessTokenSilently) => {
  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Request interceptor to add auth token
  api.interceptors.request.use(
    async (config) => {
      try {
        const token = await getAccessTokenSilently({
          authorizationParams: {
            audience: process.env.REACT_APP_AUTH0_AUDIENCE,
          },
        });
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Error getting access token:', error);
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

  return api;
};

export default createApiClient;
