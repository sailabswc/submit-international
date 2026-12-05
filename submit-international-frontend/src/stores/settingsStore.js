import { create } from 'zustand';
import api from '../services/api';

export const useSettingsStore = create((set, get) => ({
  catalog: null,
  preferences: null,
  providerConfigs: [],
  runtime: null,
  loading: false,
  saving: false,
  error: null,
  testResult: null,

  fetchCatalog: async () => {
    try {
      const { data } = await api.get('/ai-settings/catalog');
      set({ catalog: data, runtime: data.runtime || null });
    } catch (err) {
      console.error('Failed to fetch AI catalog:', err.response?.data?.message || err.message);
      set({ error: err.response?.data?.message || err.message });
    }
  },

  fetchSettings: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/ai-settings');
      set({
        preferences: data.preferences || {},
        providerConfigs: Array.isArray(data.providerConfigs) ? data.providerConfigs : [],
        runtime: data.runtime || null,
        loading: false,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, loading: false, providerConfigs: [] });
    }
  },

  savePreferences: async (prefs) => {
    set({ saving: true, error: null });
    try {
      const { data } = await api.put('/ai-settings/preferences', prefs);
      set({ preferences: data.preferences || prefs, saving: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message, saving: false });
      return false;
    }
  },

  saveProviderConfig: async () => {
    set({ error: 'External provider configuration is not enabled in this local-only release.' });
    return false;
  },

  removeProviderConfig: async () => false,

  testProvider: async () => {
    try {
      const { data } = await api.get('/ai/health');
      const result = { providerId: 'ollama-local', status: data.success ? 'connected' : 'error', message: data.reason || (data.modelReady ? 'Local AI is ready.' : `Install model ${data.model} to continue.`) };
      set({ testResult: result });
      return result;
    } catch (err) {
      const result = { providerId: 'ollama-local', status: 'error', message: err.response?.data?.reason || err.response?.data?.message || err.message };
      set({ testResult: result });
      return result;
    }
  },

  clearError: () => set({ error: null }),
}));
