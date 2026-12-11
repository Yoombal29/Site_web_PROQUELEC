import { create } from 'zustand';

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  surfaceColor: string;
  textColor: string;
  fontFamily: string;
  borderRadius: string;
  spacingScale: string;
  /** 'light' | 'dark' — stocké en string pour rester compatible avec la persistance. */
  mode: string;
  [key: string]: string;
}

export const DEFAULT_THEME: ThemeConfig = {
  primaryColor: '#2376df',
  secondaryColor: '#054393',
  accentColor: '#f59e0b',
  surfaceColor: '#ffffff',
  textColor: '#0f172a',
  fontFamily: 'Inter, sans-serif',
  borderRadius: '12px',
  spacingScale: '1.2',
  mode: 'light',
};

export const DARK_THEME: ThemeConfig = {
  primaryColor: '#60a5fa',
  secondaryColor: '#1e3a8a',
  accentColor: '#fbbf24',
  surfaceColor: '#0f172a',
  textColor: '#f8fafc',
  fontFamily: 'Inter, sans-serif',
  borderRadius: '12px',
  spacingScale: '1.2',
  mode: 'dark',
};

export interface ThemePreset {
  id: string;
  label: string;
  emoji: string;
  colors: Partial<ThemeConfig>;
}

/** Presets de marque prêts à appliquer en un clic. */
export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'proquelec',
    label: 'PROQUELEC',
    emoji: '⚡',
    colors: {
      primaryColor: '#2376df',
      secondaryColor: '#054393',
      accentColor: '#f59e0b',
      surfaceColor: '#ffffff',
      textColor: '#0f172a',
      mode: 'light',
    },
  },
  {
    id: 'ocean',
    label: 'Océan',
    emoji: '🌊',
    colors: {
      primaryColor: '#0d9488',
      secondaryColor: '#134e4a',
      accentColor: '#06b6d4',
      surfaceColor: '#f0fdfa',
      textColor: '#0f172a',
      mode: 'light',
    },
  },
  {
    id: 'sunset',
    label: 'Coucher de soleil',
    emoji: '🌅',
    colors: {
      primaryColor: '#ea580c',
      secondaryColor: '#7c2d12',
      accentColor: '#f59e0b',
      surfaceColor: '#fffbeb',
      textColor: '#1c1917',
      mode: 'light',
    },
  },
  {
    id: 'forest',
    label: 'Forêt',
    emoji: '🌿',
    colors: {
      primaryColor: '#15803d',
      secondaryColor: '#14532d',
      accentColor: '#ca8a04',
      surfaceColor: '#f7fee7',
      textColor: '#0f172a',
      mode: 'light',
    },
  },
  {
    id: 'midnight',
    label: 'Minuit',
    emoji: '🌙',
    colors: {
      primaryColor: '#60a5fa',
      secondaryColor: '#1e3a8a',
      accentColor: '#fbbf24',
      surfaceColor: '#0b1220',
      textColor: '#f8fafc',
      mode: 'dark',
    },
  },
];

export const resolveThemeMode = (theme: Pick<ThemeConfig, 'mode'>): 'light' | 'dark' =>
  theme.mode === 'dark' ? 'dark' : 'light';

export const generateThemeCssVariables = (theme: ThemeConfig): Record<string, string> => {
  return {
    '--theme-primary-color': theme.primaryColor || '#2563eb',
    '--theme-secondary-color': theme.secondaryColor || '#4f46e5',
    '--theme-accent-color': theme.accentColor || '#f59e0b',
    '--theme-surface-color': theme.surfaceColor || '#ffffff',
    '--theme-text-color': theme.textColor || '#0f172a',
    '--theme-font-family': theme.fontFamily || 'Inter, sans-serif',
    '--theme-border-radius': theme.borderRadius || '8px',
    '--theme-spacing-scale': theme.spacingScale || '1',
    '--theme-mode': resolveThemeMode(theme),
  };
};

/** Retourne les variables de thème sous forme d'objet style React. */
export const getThemeStyleObject = (theme: ThemeConfig): Record<string, string> =>
  generateThemeCssVariables(theme);

export const applyThemeCssVariables = (theme: ThemeConfig, targetDocument: Document = document) => {
  const vars = generateThemeCssVariables(theme);
  const root = targetDocument.documentElement;
  Object.entries(vars).forEach(([key, val]) => {
    root.style.setProperty(key, val);
  });
  root.dataset.builderThemeMode = resolveThemeMode(theme);
};

interface BuilderThemeState {
  themeConfig: ThemeConfig;
  setThemeConfig: (config: Partial<ThemeConfig>) => void;
  loadTheme: (config: ThemeConfig) => void;
  resetThemeState: () => void;
  applyPreset: (presetId: string) => void;
  toggleMode: () => void;
}

export const useBuilderThemeStore = create<BuilderThemeState>((set, get) => ({
  themeConfig: { ...DEFAULT_THEME },
  setThemeConfig: (config) =>
    set((state) => {
      const nextTheme = { ...state.themeConfig, ...config };
      applyThemeCssVariables(nextTheme);
      return { themeConfig: nextTheme };
    }),
  loadTheme: (config) => {
    const nextTheme = { ...DEFAULT_THEME, ...config };
    applyThemeCssVariables(nextTheme);
    set({ themeConfig: nextTheme });
  },
  resetThemeState: () =>
    set(() => {
      applyThemeCssVariables(DEFAULT_THEME);
      return { themeConfig: { ...DEFAULT_THEME } };
    }),
  applyPreset: (presetId) => {
    const preset = THEME_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    const nextTheme = { ...get().themeConfig, ...preset.colors };
    applyThemeCssVariables(nextTheme);
    set({ themeConfig: nextTheme });
  },
  toggleMode: () => {
    const current = get().themeConfig;
    const isDark = resolveThemeMode(current) === 'dark';
    const nextTheme: ThemeConfig = isDark
      ? {
          ...current,
          mode: 'light',
          surfaceColor: '#ffffff',
          textColor: '#0f172a',
        }
      : {
          ...current,
          mode: 'dark',
          surfaceColor: '#0f172a',
          textColor: '#f8fafc',
        };
    applyThemeCssVariables(nextTheme);
    set({ themeConfig: nextTheme });
  },
}));
