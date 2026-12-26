import React, { useEffect, useState } from 'react'

const resolvePhotoUrl = (photo?: number | string): string | undefined => {
  if (photo === undefined || photo === null || photo === '') return undefined
  if (typeof photo === 'number') return `https://i.pravatar.cc/160?img=${photo}`
  if (/^\d+$/.test(photo.trim())) return `https://i.pravatar.cc/160?img=${photo.trim()}`
  return photo
}

export interface EarnedBadgeItem {
  id: string
  label: string
}

export interface AlumniPerson {
  id: string
  name: string
  title?: string
  company?: string
  department?: string
  year?: number | string
  city?: string
  bio?: string
  skills?: string[]
  interests?: string
  industry?: string
  photo?: number | string
  mentor?: boolean
}

export interface AlumniMessage {
  id: string
  toId: string
  toName: string
  fromName: string
  text: string
  createdAt: string
}

export const AlumniProfileModal: React.FC<{
  person: AlumniPerson | null
  senderName: string
  earnedBadges?: EarnedBadgeItem[]
  onClose: () => void
  onBookCoffee: (person: AlumniPerson) => void
  onAnnounce: (msg: string) => void
  isFollowing?: boolean
  onToggleFollow?: (person: AlumniPerson) => void
  isSaved?: boolean
  onToggleSave?: (person: AlumniPerson) => void
}> = ({
  person,
  senderName,
  earnedBadges = [],
  onClose,
  onBookCoffee,
  onAnnounce,
  isFollowing = false,
  onToggleFollow,
  isSaved = false,
  onToggleSave,
}) => {
  const [draft, setDraft] = useState('')
  const [imgBroken, setImgBroken] = useState(false)
  const [messages, setMessages] = useState<AlumniMessage[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kk_messages') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    setImgBroken(false)
  }, [person?.id])

  useEffect(() => {
    try {
      localStorage.setItem('kk_messages', JSON.stringify(messages))
    } catch {}
  }, [messages])

  if (!person) return null

  const photoUrl = resolvePhotoUrl(person.photo)

  const handleSend = () => {
    const clean = draft.trim()
    if (!clean) return
    const item: AlumniMessage = {
      id: 'dm-' + Date.now(),
      toId: person.id,
      toName: person.name,
      fromName: senderName || 'Öğrenci',
      text: clean,
      createdAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages((prev) => [...prev, item])
    setDraft('')
    onAnnounce(`${person.name} kişisine mesaj gönderildi.`)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${person.name} Mezun Profili`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-white p-6 text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-center gap-4 sm:gap-5">
            {photoUrl && !imgBroken ? (
              <img
                src={photoUrl}
                alt={person.name}
                onError={() => setImgBroken(true)}
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-[#1c5796]/20 sm:h-24 sm:w-24"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#e8f1fc] text-2xl font-extrabold text-[#1c5796] sm:h-24 sm:w-24">
                {person.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-full bg-[#e8f1fc] px-3 py-1 text-xs font-extrabold text-[#1c5796]">
                  {person.mentor ? 'Aktif Mentor · Kahve Molası Açık' : 'Mezun Profili'}
                </span>
                {earnedBadges.map((badge) => (
                  <span
                    key={badge.id}
                    className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800"
                  >
                    ✓ {badge.label}
                  </span>
                ))}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{person.name}</h2>
              <p className="text-sm font-semibold text-muted sm:text-base">
                {[person.title, person.company].filter(Boolean).join(' · ') || 'Kariyer bilgisi belirtilmedi'}
              </p>
              <p className="mt-1 text-xs font-medium text-muted sm:text-sm">
                {[person.department, person.year ? `${person.year} mezunu` : '', person.city]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Profil penceresini kapat"
            className="rounded-xl border border-line px-3 py-2 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {person.bio && (
            <div className="rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed dark:bg-slate-800">
              <strong className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-muted">
                Hakkında
              </strong>
              <p>{person.bio}</p>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-line p-4">
              <span className="block text-xs font-bold text-muted">Sektör</span>
              <strong className="mt-1 block text-sm font-extrabold">{person.industry || 'Belirtilmedi'}</strong>
            </div>
            <div className="rounded-2xl border border-line p-4">
              <span className="block text-xs font-bold text-muted">Şehir / Konum</span>
              <strong className="mt-1 block text-sm font-extrabold">{person.city || 'Belirtilmedi'}</strong>
            </div>
            <div className="rounded-2xl border border-line p-4">
              <span className="block text-xs font-bold text-muted">İlgi Alanları</span>
              <strong className="mt-1 block text-sm font-extrabold">{person.interests || 'Belirtilmedi'}</strong>
            </div>
          </div>

          {person.skills && person.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {person.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#e8f1fc] px-3.5 py-1.5 text-xs font-extrabold text-[#1c5796]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onBookCoffee(person)}
              className="rounded-xl bg-[#1c5796] px-5 py-3 text-sm font-extrabold text-white hover:opacity-95"
            >
              Kahve Molası Planla
            </button>
            {onToggleFollow && (
              <button
                type="button"
                onClick={() => onToggleFollow(person)}
                className={`rounded-xl border px-5 py-3 text-sm font-extrabold transition ${
                  isFollowing
                    ? 'border-[#1c5796] bg-[#e8f1fc] text-[#1c5796]'
                    : 'border-line hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {isFollowing ? 'Takiptesin ✓' : '+ Takip Et'}
              </button>
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(person)}
                className={`rounded-xl border px-4 py-3 text-sm font-extrabold transition ${
                  isSaved
                    ? 'border-amber-500 bg-amber-50 text-amber-900'
                    : 'border-line hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {isSaved ? 'Kaydedildi' : 'Kaydet'}
              </button>
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-line bg-slate-50 p-5 dark:bg-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold">Mezuna Mesaj Gönder</h3>
              <span className="text-xs font-semibold text-muted">
                Mesajların Mesaj Kutum sekmesinde görünür
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend()
                }}
                placeholder={`${person.name} kişisine mesaj yaz...`}
                className="min-h-11 flex-1 rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-[#1c5796] dark:bg-slate-900"
              />
              <button
                type="button"
                onClick={handleSend}
                className="min-h-11 rounded-xl bg-[#0f294a] px-5 text-sm font-extrabold text-white hover:opacity-95"
              >
                Gönder
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}