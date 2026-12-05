import { create } from 'zustand';
import api from '../services/api';

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';
const DEMO_PREFERENCES_KEY = 'submit-demo-jurisdiction-preferences';
const getDemoUser = () => {
  let preferences = {};
  try { preferences = JSON.parse(localStorage.getItem(DEMO_PREFERENCES_KEY) || '{}'); } catch { preferences = {}; }
  return { ...demoUser, ...preferences };
};
const demoUser = {
  id: 'local-demo-admin',
  email: 'admin@submit.local',
  firstName: 'SubMIT',
  lastName: 'Administrator',
  fullName: 'SubMIT Administrator',
  companyName: 'SA-iLabs',
  role: 'admin',
  companyId: 'local-demo-company',
  preferredCountryCode: 'ZA',
  preferredLocale: 'en-ZA',
};

export const useAuthStore = create((set) => ({
  user: DEMO_MODE ? getDemoUser() : null,
  isAuthenticated: DEMO_MODE || !!localStorage.getItem('token'),
  loading: false,
  error: null,

  login: async (email, password) => {
    if (DEMO_MODE) {
      const user = { ...getDemoUser(), email: email || demoUser.email };
      localStorage.setItem('token', 'local-demo-session');
      set({ user, isAuthenticated: true, loading: false, error: null });
      return { user, token: 'local-demo-session' };
    }
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      set({ user: data.user, isAuthenticated: true, loading: false, error: null });
      return data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      set({ loading: false, error: errorMessage, isAuthenticated: false });
      throw error;
    }
  },

  register: async (userData) => {
    if (DEMO_MODE) {
      const user = { ...getDemoUser(), preferredCountryCode: userData.countryCode || 'ZA', preferredLocale: userData.locale || 'en-ZA' };
      localStorage.setItem(DEMO_PREFERENCES_KEY, JSON.stringify({ preferredCountryCode: user.preferredCountryCode, preferredLocale: user.preferredLocale }));
      set({ user, isAuthenticated: true, loading: false, error: null });
      return { user, token: 'local-demo-session' };
    }
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', {
        email: userData.email,
        password: userData.password,
        fullName: `${userData.firstName} ${userData.lastName}`,
        companyName: userData.companyName,
        countryCode: userData.countryCode || 'ZA',
        locale: userData.locale || 'en-ZA',
      });
      localStorage.setItem('token', data.token);
      set({ user: data.user, isAuthenticated: true, loading: false, error: null });
      return data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
      set({ loading: false, error: errorMessage, isAuthenticated: false });
      throw error;
    }
  },

  updatePreferences: async (countryCode, locale) => {
    if (DEMO_MODE) {
      const user = { ...(useAuthStore.getState().user || getDemoUser()), preferredCountryCode: countryCode, preferredLocale: locale };
      localStorage.setItem(DEMO_PREFERENCES_KEY, JSON.stringify({ preferredCountryCode: countryCode, preferredLocale: locale }));
      set({ user });
      return user;
    }
    const { data } = await api.put('/auth/preferences', { countryCode, locale });
    const current = useAuthStore.getState().user || {};
    const user = { ...current, ...data.data };
    set({ user });
    return user;
  },

  logout: () => {
    if (DEMO_MODE) {
      set({ user: getDemoUser(), isAuthenticated: true, error: null });
      return;
    }
    localStorage.removeItem('token');
    set({ user: null, isAuthenticated: false, error: null });
  },

  fetchUser: async () => {
    if (DEMO_MODE) {
      set({ user: getDemoUser(), isAuthenticated: true, error: null });
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      set({ user: data, isAuthenticated: true, error: null });
    } catch {
      localStorage.removeItem('token');
      set({ isAuthenticated: false, user: null, error: 'Session expired' });
    }
  },

  clearError: () => set({ error: null }),
}));
