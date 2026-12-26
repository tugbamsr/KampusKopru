export type EarnedBadge = {
  id: string
  label: string
  tier?: 'bronze' | 'silver' | 'gold'
}

const BADGE_LABELS: Record<string, string> = {
  first_event: 'İlk Etkinlik',
  qr_checkin: 'QR Katılımcı',
  first_coffee: 'Kahve Molası',
  mentor_grad: 'Mentorluk Mezunu',
  first_apply: 'İlk Başvuru',
  profile_ready: 'Tam Profil',
}

export function loadEarnedBadges(userId: string): EarnedBadge[] {
  if (!userId) return []
  try {
    const raw = localStorage.getItem('kk_achievements_v1')
    if (!raw) return []
    const parsed = JSON.parse(raw) as Record<string, string[] | { unlocked?: string[] }>
    const entry = parsed[userId]
    const ids = Array.isArray(entry) ? entry : entry?.unlocked ?? []
    return ids.map((id) => ({
      id,
      label: BADGE_LABELS[id] ?? id,
      tier: id === 'mentor_grad' || id === 'profile_ready' ? 'gold' : 'silver',
    }))
  } catch {
    return []
  }
}