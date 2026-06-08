import { create } from 'zustand';
import {
  loadSettings,
  saveSettings,
  type PersistedSettings,
} from '@/utils/persist';
import type { GlitchIntensity } from '@/engine';

const DEFAULT_SETTINGS: PersistedSettings = {
  language: 'zh-CN',
  sound: true,
  glitchIntensity: 'full',
  highContrast: false,
};

interface SettingsStore extends PersistedSettings {
  setLanguage: (language: 'zh-CN' | 'en-US') => void;
  setSound: (sound: boolean) => void;
  setGlitchIntensity: (intensity: GlitchIntensity) => void;
  setHighContrast: (on: boolean) => void;
}

export const useSettingsStore = create<SettingsStore>((set, get) => {
  const initial = loadSettings() ?? DEFAULT_SETTINGS;

  const persist = () => {
    const { language, sound, glitchIntensity, highContrast } = get();
    saveSettings({ language, sound, glitchIntensity, highContrast });
  };

  return {
    ...initial,
    setLanguage: (language) => {
      set({ language });
      persist();
    },
    setSound: (sound) => {
      set({ sound });
      persist();
    },
    setGlitchIntensity: (glitchIntensity) => {
      set({ glitchIntensity });
      persist();
    },
    setHighContrast: (highContrast) => {
      set({ highContrast });
      persist();
    },
  };
});
