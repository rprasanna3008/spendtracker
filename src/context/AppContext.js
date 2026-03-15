import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getSpendings,
  getCategories,
  getProfile,
  getSettings,
  saveSpending,
  deleteSpending,
  updateSpending,
  saveCategories,
  saveProfile,
  saveSettings,
} from '../utils/storage';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [spendings, setSpendings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [profile, setProfileState] = useState({ name: '', email: '', currency: 'USD', monthlyBudget: '' });
  const [settings, setSettingsState] = useState({ faceIdEnabled: false });
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    const [s, c, p, st] = await Promise.all([
      getSpendings(),
      getCategories(),
      getProfile(),
      getSettings(),
    ]);
    setSpendings(s);
    setCategories(c);
    setProfileState(p);
    setSettingsState(st);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const addSpending = async (spending) => {
    await saveSpending(spending);
    setSpendings((prev) => [spending, ...prev]);
  };

  const removeSpending = async (id) => {
    await deleteSpending(id);
    setSpendings((prev) => prev.filter((s) => s.id !== id));
  };

  const editSpending = async (updated) => {
    await updateSpending(updated);
    setSpendings((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const updateCategories = async (cats) => {
    await saveCategories(cats);
    setCategories(cats);
  };

  const updateProfile = async (p) => {
    await saveProfile(p);
    setProfileState(p);
  };

  const updateSettings = async (s) => {
    await saveSettings(s);
    setSettingsState(s);
  };

  return (
    <AppContext.Provider
      value={{
        spendings,
        categories,
        profile,
        settings,
        loading,
        addSpending,
        removeSpending,
        editSpending,
        updateCategories,
        updateProfile,
        updateSettings,
        reload: loadAll,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
