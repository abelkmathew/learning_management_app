import axios from 'axios';
import authService from './authService';

// baseURL should be 'http://localhost:8080/api' to bypass dev proxy issues
const API = axios.create({
  baseURL: 'http://localhost:8080/api',
});

API.interceptors.request.use(
  (config) => {
    const user = authService.getCurrentUser();
    if (user?.accessToken) {
      config.headers.Authorization = `Bearer ${user.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      authService.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default API;
