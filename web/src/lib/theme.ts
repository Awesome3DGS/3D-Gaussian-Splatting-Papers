/**
 * Theme preference: "system" follows the OS, "light"/"dark" are explicit and
 * remembered. The class on <html> is what CSS and Tailwind's dark variant read.
 */
export type ThemeMode = 'system' | 'light' | 'dark'

export const THEME_KEY = '3dgs-theme'

export function readThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* storage blocked: fall back to system */
  }
  return 'system'
}

export function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function resolvedTheme(mode: ThemeMode): 'light' | 'dark' {
  return mode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : mode
}

export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement
  const next = resolvedTheme(mode)
  const changed = root.classList.contains('dark') !== (next === 'dark')
  root.classList.toggle('dark', next === 'dark')
  root.style.colorScheme = next
  if (changed) {
    // One short color fade while flipping, never a hard cut.
    root.classList.add('theme-anim')
    window.setTimeout(() => root.classList.remove('theme-anim'), 260)
  }
}

export function saveThemeMode(mode: ThemeMode) {
  try {
    if (mode === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, mode)
  } catch {
    /* storage blocked: the choice still applies for this session */
  }
}
