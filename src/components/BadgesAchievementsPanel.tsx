import React, { useEffect, useMemo, useState } from 'react'

export interface BadgeActivityInput {
  eventCount: number
  qrAttendanceCount: number
  mentoringCount: number
  completedMentoringCount: number
  applicationCount: number
  profilePercent: number
}

export interface BadgeDefinition {
  id: string
  title: string
  category: 'Etkinlik' | 'Mentorluk' | 'Kariyer' | 'Profil'
  description: string
  target: number
  current: number
  points: number
}

interface BadgesAchievementsPanelProps {
  userId: string
  activity: BadgeActivityInput
  onAnnounce?: (msg: string, error?: boolean) => void
}

const UNLOCKED_KEY_PREFIX = 'kk_unlocked_badges_v1_'

function loadUnlocked(userId: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(`${UNLOCKED_KEY_PREFIX}${userId || 'guest'}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

export function BadgesAchievementsPanel({
  userId,
  activity,
  onAnnounce,
}: BadgesAchievementsPanelProps) {
  const [unlockedDates, setUnlockedDates] = useState<Record<string, string>>(() =>
    loadUnlocked(userId),
  )

  useEffect(() => {
    setUnlockedDates(loadUnlocked(userId))
  }, [userId])

  const badges = useMemo<BadgeDefinition[]>(() => {
    const totalEventSignal = activity.eventCount + activity.qrAttendanceCount
    return [
      {
        id: 'event-explorer',
        title: 'Kampüs Kaşifi',
        category: 'Etkinlik',
        description: 'En az 1 etkinliğe kaydol veya QR ile katılım sağla.',
        target: 1,
        current: totalEventSignal,
        points: 50,
      },
      {
        id: 'qr-regular',
        title: 'QR Düzenlisi',
        category: 'Etkinlik',
        description: 'Kamera veya kodla 2 etkinlik girişi tamamla.',
        target: 2,
        current: activity.qrAttendanceCount,
        points: 100,
      },
      {
        id: 'coffee-starter',
        title: 'Kahve Molası Adımı',
        category: 'Mentorluk',
        description: 'Mezunlarla en az 1 mentorluk görüşmesi planla.',
        target: 1,
        current: activity.mentoringCount,
        points: 75,
      },
      {
        id: 'mentor-graduate',
        title: 'Görüşme Tamamlayıcı',
        category: 'Mentorluk',
        description: 'En az 1 mentorluk görüşmesini tamamlandı olarak işaretle.',
        target: 1,
        current: activity.completedMentoringCount,
        points: 125,
      },
      {
        id: 'career-challenger',
        title: 'Kariyer Adayı',
        category: 'Kariyer',
        description: 'Staj, iş veya vaka çalışması için en az 1 başvuru gönder.',
        target: 1,
        current: activity.applicationCount,
        points: 100,
      },
      {
        id: 'profile-ready',
        title: 'Vitrin Hazır',
        category: 'Profil',
        description: 'Profil ve CV tamamlama oranını %80 ve üzerine çıkar.',
        target: 80,
        current: activity.profilePercent,
        points: 100,
      },
    ]
  }, [activity])

  useEffect(() => {
    const newlyEarned = badges.filter((b) => b.current >= b.target && !unlockedDates[b.id])
    if (!newlyEarned.length) return

    const today = new Date().toLocaleDateString('tr-TR')
    const nextMap: Record<string, string> = { ...unlockedDates }
    for (const badge of newlyEarned) {
      nextMap[badge.id] = today
    }

    setUnlockedDates(nextMap)
    try {
      localStorage.setItem(`${UNLOCKED_KEY_PREFIX}${userId || 'guest'}`, JSON.stringify(nextMap))
    } catch {
      // storage unavailable
    }

    if (newlyEarned.length === 1) {
      onAnnounce?.(`Yeni rozet kazandın: ${newlyEarned[0].title}!`)
    } else {
      onAnnounce?.(`${newlyEarned.length} yeni rozet kazandın!`)
    }
  }, [badges, unlockedDates, userId, onAnnounce])

  const earnedCount = badges.filter((b) => b.current >= b.target || Boolean(unlockedDates[b.id])).length
  const totalPoints = badges.reduce(
    (sum, b) => (b.current >= b.target || Boolean(unlockedDates[b.id]) ? sum + b.points : sum),
    0,
  )

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em]">Rozetler ve Başarılar</h2>
          <p className="mt-1 text-sm text-muted">
            Etkinlik katılımları, mentorluk görüşmeleri ve kariyer görevleriyle rozet kilidini aç.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-800">
            {earnedCount} / {badges.length} rozet
          </span>
          <span className="rounded-full bg-[#eaf2fc] px-3 py-1 text-xs font-extrabold text-[#204f83]">
            {totalPoints} puan
          </span>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {badges.map((badge) => {
          const isEarned = badge.current >= badge.target || Boolean(unlockedDates[badge.id])
          const pct = Math.min(100, Math.round((badge.current / Math.max(1, badge.target)) * 100))

          return (
            <article
              key={badge.id}
              className={`rounded-xl border p-4 transition-colors ${
                isEarned ? 'border-emerald-200 bg-emerald-50/40' : 'border-line bg-canvas/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    {badge.category} · +{badge.points} puan
                  </span>
                  <h3 className="mt-0.5 text-sm font-extrabold text-navy">{badge.title}</h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                    isEarned ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {isEarned ? 'Kazanıldı' : 'Devam Ediyor'}
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-muted">{badge.description}</p>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-navy">
                  <span>
                    {Math.min(badge.current, badge.target)} / {badge.target}
                  </span>
                  <span>%{pct}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${isEarned ? 'bg-emerald-600' : 'bg-brand'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {isEarned && unlockedDates[badge.id] && (
                <p className="mt-2 text-[11px] font-semibold text-emerald-800">
                  Kazanım tarihi: {unlockedDates[badge.id]}
                </p>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}