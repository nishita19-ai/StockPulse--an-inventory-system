import axios from 'axios';

// Detect base URL. If in production, relative '/api' works. If in local non-docker, VITE_API_URL or localhost works.
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to extract standard envelope or friendly error message
apiClient.interceptors.response.use(
  (response) => {
    // If backend returns the custom wrapper { success: true, data: ..., message: ... }
    if (response.data && response.data.success !== undefined) {
      return response.data; // Return the entire envelope to handle success/message in pages
    }
    return { success: true, data: response.data, message: 'Success' };
  },
  (error) => {
    let errorMsg = 'An unexpected error occurred';
    
    if (error.response) {
      // Look for the standard error envelope { success: false, message: '...', data: ... }
      if (error.response.data && error.response.data.message) {
        errorMsg = error.response.data.message;
      } else if (typeof error.response.data === 'string') {
        errorMsg = error.response.data;
      } else {
        errorMsg = `Error: ${error.response.status} - ${error.response.statusText}`;
      }
    } else if (error.request) {
      errorMsg = 'No response received from server. Please check your connection.';
    } else {
      errorMsg = error.message;
    }
    
    return Promise.reject(new Error(errorMsg));
  }
);

export default apiClient;
