import { create } from 'zustand'

export type AdminTheme = 'dark' | 'light'

const STORAGE_KEY = 'portfolio_admin_theme'

function applyThemeToDocument(theme: AdminTheme) {
  const root = document.documentElement
  root.classList.remove('dark', 'light')
  root.classList.add(theme)
  root.style.colorScheme = theme
}

function getInitialTheme(): AdminTheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Ignore storage access errors
  }
  return 'dark'
}

interface ThemeState {
  theme: AdminTheme
  setTheme: (theme: AdminTheme) => void
  toggleTheme: () => void
}

const initialTheme = getInitialTheme()
if (typeof document !== 'undefined') {
  applyThemeToDocument(initialTheme)
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initialTheme,

  setTheme: (theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Ignore storage access errors
    }
    applyThemeToDocument(theme)
    set({ theme })
  },

  toggleTheme: () => {
    const next: AdminTheme = get().theme === 'dark' ? 'light' : 'dark'
    get().setTheme(next)
  },
}))
