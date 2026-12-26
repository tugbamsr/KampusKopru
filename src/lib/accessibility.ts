export type FontScale = 'normal' | 'large' | 'xlarge'

export interface AccessibilitySettings {
  fontScale: FontScale
  highContrast: boolean
  reducedMotion: boolean
  screenReaderHints: boolean
  keyboardShortcuts: boolean
}

const STORAGE_KEY = 'kk_accessibility_v1'

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  fontScale: 'normal',
  highContrast: false,
  reducedMotion: false,
  screenReaderHints: true,
  keyboardShortcuts: true,
}

export function loadAccessibilitySettings(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_ACCESSIBILITY
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>
    return {
      fontScale:
        parsed.fontScale === 'large' || parsed.fontScale === 'xlarge'
          ? parsed.fontScale
          : 'normal',
      highContrast: Boolean(parsed.highContrast),
      reducedMotion: Boolean(parsed.reducedMotion),
      screenReaderHints:
        parsed.screenReaderHints === undefined ? true : Boolean(parsed.screenReaderHints),
      keyboardShortcuts:
        parsed.keyboardShortcuts === undefined ? true : Boolean(parsed.keyboardShortcuts),
    }
  } catch {
    return DEFAULT_ACCESSIBILITY
  }
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Depolama erişimi kısıtlıysa sessiz geç
  }
}

export function applyAccessibilityToDocument(settings: AccessibilitySettings): void {
  const root = document.documentElement
  root.dataset.fontScale = settings.fontScale
  root.dataset.highContrast = settings.highContrast ? 'true' : 'false'
  root.dataset.reducedMotion = settings.reducedMotion ? 'true' : 'false'
  root.classList.toggle('high-contrast', settings.highContrast)
  root.classList.toggle('reduce-motion', settings.reducedMotion)

  const pct =
    settings.fontScale === 'xlarge' ? '125%' : settings.fontScale === 'large' ? '112.5%' : '100%'
  root.style.fontSize = pct
}