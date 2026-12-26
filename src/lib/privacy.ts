export type ProfileVisibility = 'public' | 'members' | 'mentors_only' | 'private'
export type MessagingPermission = 'everyone' | 'following_only' | 'mentors_only' | 'none'

export interface PrivacySettings {
  profileVisibility: ProfileVisibility
  messagingPermission: MessagingPermission
  showEmail: boolean
  showPhone: boolean
  blockedIds: string[]
}

export interface SafetyReport {
  id: string
  targetId: string
  targetName: string
  reason: string
  details: string
  createdAt: string
  status: 'İnceleniyor' | 'Çözüldü'
}

const PRIVACY_KEY = 'kk_privacy_settings'
const REPORTS_KEY = 'kk_safety_reports'

export const defaultPrivacySettings: PrivacySettings = {
  profileVisibility: 'members',
  messagingPermission: 'everyone',
  showEmail: false,
  showPhone: false,
  blockedIds: [],
}

export function loadPrivacySettings(): PrivacySettings {
  try {
    const raw = localStorage.getItem(PRIVACY_KEY)
    if (!raw) return defaultPrivacySettings
    return { ...defaultPrivacySettings, ...JSON.parse(raw) }
  } catch {
    return defaultPrivacySettings
  }
}

export function savePrivacySettings(next: PrivacySettings) {
  try {
    localStorage.setItem(PRIVACY_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable
  }
}

export function loadSafetyReports(): SafetyReport[] {
  try {
    const raw = localStorage.getItem(REPORTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveSafetyReports(next: SafetyReport[]) {
  try {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable
  }
}