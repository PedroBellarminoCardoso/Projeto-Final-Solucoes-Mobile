import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { darkColors, lightColors, ThemeColors } from '../theme/colors';
import {
  loadDarkMode,
  loadNotificationsEnabled,
  saveDarkMode,
  saveNotificationsEnabled
} from '../services/storage';

interface SettingsContextValue {
  loaded: boolean;
  isDark: boolean;
  colors: ThemeColors;
  notificationsEnabled: boolean;
  setDarkMode: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [notificationsEnabled, setNotificationsEnabledState] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const carregarConfiguracoes = async () => {
      try {
        const [dark, notifications] = await Promise.all([loadDarkMode(), loadNotificationsEnabled()]);
        setIsDark(dark);
        setNotificationsEnabledState(notifications);
      } catch (error) {
        console.log('Não foi possível carregar as configurações:', error);
      } finally {
        setLoaded(true);
      }
    };
    carregarConfiguracoes();
  }, []);

  const setDarkMode = (enabled: boolean) => {
    setIsDark(enabled);
    saveDarkMode(enabled);
  };

  const setNotificationsEnabled = (enabled: boolean) => {
    setNotificationsEnabledState(enabled);
    saveNotificationsEnabled(enabled);
  };

  const value = useMemo<SettingsContextValue>(
    () => ({
      loaded,
      isDark,
      colors: isDark ? darkColors : lightColors,
      notificationsEnabled,
      setDarkMode,
      setNotificationsEnabled
    }),
    [loaded, isDark, notificationsEnabled]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings deve ser usado dentro de SettingsProvider');
  }
  return context;
}

// Atalho para quem só precisa das cores do tema atual.
export function useTheme() {
  const { colors, isDark } = useSettings();
  return { colors, isDark };
}
