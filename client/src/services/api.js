import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor for unified response unwrapping & error handling
api.interceptors.response.use(
  (response) => {
    // If backend envelope { success: true, data: ... }
    if (response.data && response.data.data !== undefined) {
      return response.data.data;
    }
    return response.data;
  },
  (error) => {
    const errorData = error.response?.data?.error;
    const message = errorData?.message || error.message || 'An unexpected error occurred';
    
    // Attach error message and code
    const customError = new Error(message);
    customError.code = errorData?.code || 'UNKNOWN_ERROR';
    customError.status = error.response?.status;
    customError.details = errorData?.details || null;
    
    return Promise.reject(customError);
  }
);

export default api;
