import api from './api';

export const authService = {
  async login(credentials) {
    // credentials contient { email, password }
    const response = await api.post('/auth/login', credentials);
    return response.data; 
  },

  async register(payload) {
    const response = await api.post('/auth/register', payload);
    return response.data;
  },

  async me() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Maintenir les exports nommés pour la compatibilité
export const login = authService.login;
export const register = authService.register;
export const me = authService.me;
export const logout = authService.logout;
