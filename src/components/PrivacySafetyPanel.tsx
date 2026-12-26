import React, { useState } from 'react'
import type {
  MessagingPermission,
  PrivacySettings,
  ProfileVisibility,
  SafetyReport,
} from '../lib/privacy'

interface AlumniSummary {
  id: string
  name: string
  company?: string
  city?: string
}

interface Props {
  settings: PrivacySettings
  reports: SafetyReport[]
  alumni: AlumniSummary[]
  onUpdateSettings: (next: PrivacySettings) => void
  onUnblock: (id: string, name: string) => void
  onSubmitReport: (targetId: string, targetName: string, reason: string, details: string) => void
  onClearReports: () => void
}

const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const field = 'min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy'
const outline =
  'inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-extrabold text-brand hover:bg-blue-50'
const solid =
  'inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy disabled:opacity-50'

export function PrivacySafetyPanel({
  settings,
  reports,
  alumni,
  onUpdateSettings,
  onUnblock,
  onSubmitReport,
  onClearReports,
}: Props) {
  const [targetId, setTargetId] = useState(alumni[0]?.id ?? '')
  const [reason, setReason] = useState('Uygunsuz davranış veya dil')
  const [details, setDetails] = useState('')

  const blockedUsers = settings.blockedIds.map((id) => {
    const found = alumni.find((a) => a.id === id)
    return {
      id,
      name: found?.name ?? id,
      meta: [found?.company, found?.city].filter(Boolean).join(' · ') || 'Kullanıcı',
    }
  })

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetId) return
    const target = alumni.find((a) => a.id === targetId)
    onSubmitReport(targetId, target?.name ?? 'Kullanıcı', reason, details.trim())
    setDetails('')
  }

  return (
    <div className="grid max-w-4xl gap-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Gizlilik ve Güvenlik</h1>
        <p className="mt-1 text-sm font-medium text-muted">
          Profil görünürlüğünü, mesajlaşma izinlerini, engellediğin kullanıcıları ve şikâyet kayıtlarını yönet.
        </p>
      </div>

      {/* Görünürlük ve Mesajlaşma İzinleri */}
      <section className={`${card} grid gap-5 p-5`}>
        <h2 className="text-lg font-extrabold tracking-tight">Görünürlük ve İletişim İzinleri</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-extrabold">
            Profil Görünürlüğü
            <select
              className={field}
              value={settings.profileVisibility}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  profileVisibility: e.target.value as ProfileVisibility,
                })
              }
            >
              <option value="public">Herkese açık</option>
              <option value="members">Sadece KampüsKöprü üyeleri</option>
              <option value="mentors_only">Sadece aktif mentorlar</option>
              <option value="private">Gizli (sadece ben)</option>
            </select>
          </label>

          <label className="grid gap-1.5 text-sm font-extrabold">
            Mesajlaşma İzni
            <select
              className={field}
              value={settings.messagingPermission}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  messagingPermission: e.target.value as MessagingPermission,
                })
              }
            >
              <option value="everyone">Herkes mesaj gönderebilir</option>
              <option value="following_only">Sadece takip ettiklerim</option>
              <option value="mentors_only">Sadece mentorlar</option>
              <option value="none">Kimse mesaj gönderemesin</option>
            </select>
          </label>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex min-h-11 items-center gap-2.5 rounded-xl border border-line px-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={settings.showEmail}
              onChange={(e) => onUpdateSettings({ ...settings, showEmail: e.target.checked })}
            />
            E-posta adresimi profilimde göster
          </label>
          <label className="flex min-h-11 items-center gap-2.5 rounded-xl border border-line px-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={settings.showPhone}
              onChange={(e) => onUpdateSettings({ ...settings, showPhone: e.target.checked })}
            />
            Telefon numaramı profilimde göster
          </label>
        </div>
      </section>

      {/* Engellenen Kullanıcılar */}
      <section className={`${card} grid gap-4 p-5`}>
        <h2 className="text-lg font-extrabold tracking-tight">
          Engellenen Kullanıcılar ({blockedUsers.length})
        </h2>
        {blockedUsers.length ? (
          <div className="divide-y divide-line">
            {blockedUsers.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-extrabold">{u.name}</p>
                  <p className="text-xs font-semibold text-muted">{u.meta}</p>
                </div>
                <button type="button" className={outline} onClick={() => onUnblock(u.id, u.name)}>
                  Engeli Kaldır
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm font-semibold text-muted">Engellediğin herhangi bir kullanıcı yok.</p>
        )}
      </section>

      {/* Kullanıcı Şikâyet Etme */}
      <section className={`${card} grid gap-4 p-5`}>
        <h2 className="text-lg font-extrabold tracking-tight">Kullanıcı Bildir / Şikâyet Et</h2>
        <form onSubmit={handleReportSubmit} className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-extrabold">
              Kullanıcı
              <select
                className={field}
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
              >
                {alumni.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-sm font-extrabold">
              Şikâyet Nedeni
              <select
                className={field}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="Uygunsuz davranış veya dil">Uygunsuz davranış veya dil</option>
                <option value="Spam veya yanıltıcı içerik">Spam veya yanıltıcı içerik</option>
                <option value="Sahte profil şüphesi">Sahte profil şüphesi</option>
                <option value="Kişisel veri ihlali">Kişisel veri ihlali</option>
                <option value="Diğer">Diğer</option>
              </select>
            </label>
          </div>

          <label className="grid gap-1.5 text-sm font-extrabold">
            Açıklama (isteğe bağlı)
            <textarea
              rows={3}
              className={field}
              value={details}
              maxLength={400}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Yaşanan durumu kısaca özetle..."
            />
          </label>

          <button type="submit" className={`${solid} justify-self-start`}>
            Bildirimi Gönder
          </button>
        </form>

        {reports.length > 0 && (
          <div className="mt-2 border-t border-line pt-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold">Gönderilen Bildirimler ({reports.length})</h3>
              <button type="button" className={outline} onClick={onClearReports}>
                Geçmişi Temizle
              </button>
            </div>
            <div className="divide-y divide-line">
              {reports.map((r) => (
                <div key={r.id} className="flex flex-wrap items-start justify-between gap-2 py-2.5 text-sm">
                  <div>
                    <p className="font-extrabold">{r.targetName} · {r.reason}</p>
                    {r.details && <p className="text-muted">{r.details}</p>}
                    <p className="text-xs text-muted">{r.createdAt}</p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-900">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}