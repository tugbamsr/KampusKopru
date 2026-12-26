import React, { useMemo, useState } from 'react'
import type {
  FairBooth,
  FairMeetingRequest,
  FairRequestStatus,
  FairSector,
} from '../lib/virtualCareerFair'

interface VirtualCareerFairPanelProps {
  role: 'Öğrenci' | 'Mezun' | 'Üniversite Yöneticisi'
  currentUserId: string
  currentUserName: string
  currentUserDepartment: string
  defaultCompany?: string
  defaultCity?: string
  booths: FairBooth[]
  requests: FairMeetingRequest[]
  onCreateBooth: (input: {
    companyName: string
    sector: FairSector
    city: string
    tagline: string
    about: string
    openRoles: string[]
    representativeName: string
    representativeTitle: string
    availableSlots: string[]
    meetingLink: string
  }) => void
  onToggleBoothStatus: (boothId: string) => void
  onRequestMeeting: (input: {
    boothId: string
    preferredSlot: string
    topic: string
  }) => void
  onDecideRequest: (requestId: string, decision: Exclude<FairRequestStatus, 'Beklemede'>) => void
  onAnnounce?: (message: string, error?: boolean) => void
}

const SECTORS: FairSector[] = [
  'Teknoloji',
  'Otomotiv',
  'İnsan Kaynakları',
  'Üretim',
  'Finans & Danışmanlık',
]

const SLOT_OPTIONS = ['10:00', '10:30', '11:00', '13:30', '14:00', '14:30', '15:30', '16:00', '16:30']

export function VirtualCareerFairPanel({
  role,
  currentUserId,
  currentUserName,
  currentUserDepartment,
  defaultCompany,
  defaultCity,
  booths,
  requests,
  onCreateBooth,
  onToggleBoothStatus,
  onRequestMeeting,
  onDecideRequest,
  onAnnounce,
}: VirtualCareerFairPanelProps) {
  const [search, setSearch] = useState('')
  const [sectorFilter, setSectorFilter] = useState<string>('')
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Yeni dijital stant formu
  const [companyName, setCompanyName] = useState(defaultCompany ?? '')
  const [sector, setSector] = useState<FairSector>('Teknoloji')
  const [city, setCity] = useState(defaultCity ?? 'Bursa')
  const [tagline, setTagline] = useState('')
  const [about, setAbout] = useState('')
  const [rolesText, setRolesText] = useState('Stajyer, Yeni Mezun Adayı')
  const [representativeName, setRepresentativeName] = useState(currentUserName)
  const [representativeTitle, setRepresentativeTitle] = useState('Temsilci')
  const [selectedSlots, setSelectedSlots] = useState<string[]>(['11:00', '14:00', '16:00'])
  const [meetingLink, setMeetingLink] = useState('')

  // Öğrenci görüşme talebi formu
  const [activeBoothId, setActiveBoothId] = useState<string | null>(null)
  const [preferredSlot, setPreferredSlot] = useState('')
  const [topic, setTopic] = useState('')

  const canManageBooths = role === 'Mezun' || role === 'Üniversite Yöneticisi'

  const filteredBooths = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR')
    return booths.filter((b) => {
      const matchSector = !sectorFilter || b.sector === sectorFilter
      const matchQuery =
        !q ||
        `${b.companyName} ${b.city} ${b.tagline} ${b.openRoles.join(' ')} ${b.representativeName}`
          .toLocaleLowerCase('tr-TR')
          .includes(q)
      const visibleToRole = role === 'Üniversite Yöneticisi' || b.isActive
      return matchSector && matchQuery && visibleToRole
    })
  }, [booths, search, sectorFilter, role])

  const visibleRequests = useMemo(() => {
    if (role === 'Üniversite Yöneticisi') return requests
    if (role === 'Mezun') {
      const ownedBoothIds = new Set(booths.filter((b) => b.ownerId === currentUserId).map((b) => b.id))
      return requests.filter(
        (r) => ownedBoothIds.has(r.boothId) || r.representativeName === currentUserName,
      )
    }
    return requests.filter((r) => r.studentId === currentUserId || r.studentId === 'demo-ogrenci')
  }, [requests, booths, role, currentUserId, currentUserName])

  const toggleSlot = (slot: string) => {
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    )
  }

  const handleBoothSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (companyName.trim().length < 2 || tagline.trim().length < 8) {
      onAnnounce?.('Lütfen şirket adı ve kısa stant sloganı gir.', true)
      return
    }
    if (!selectedSlots.length) {
      onAnnounce?.('En az bir görüşme saati seçmelisin.', true)
      return
    }
    const slug = companyName
      .trim()
      .toLocaleLowerCase('tr-TR')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    onCreateBooth({
      companyName: companyName.trim(),
      sector,
      city: city.trim() || 'İstanbul',
      tagline: tagline.trim(),
      about: about.trim() || `${companyName.trim()} sanal fuar standı.`,
      openRoles: rolesText
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      representativeName: representativeName.trim() || currentUserName,
      representativeTitle: representativeTitle.trim() || 'Şirket Temsilcisi',
      availableSlots: selectedSlots,
      meetingLink: meetingLink.trim() || `https://meet.kampuskopru.edu.tr/${slug || 'stand'}`,
    })
    setTagline('')
    setAbout('')
    setShowCreateForm(false)
  }

  const openRequestModal = (booth: FairBooth) => {
    setActiveBoothId(booth.id)
    setPreferredSlot(booth.availableSlots[0] ?? '')
    setTopic('')
  }

  const submitMeetingRequest = (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeBoothId) return
    if (!preferredSlot) {
      onAnnounce?.('Lütfen bir görüşme saati seç.', true)
      return
    }
    if (topic.trim().length < 8) {
      onAnnounce?.('Lütfen görüşmek istediğin konuyu en az 8 karakterle özetle.', true)
      return
    }
    onRequestMeeting({
      boothId: activeBoothId,
      preferredSlot,
      topic: topic.trim(),
    })
    setActiveBoothId(null)
    setTopic('')
  }

  const activeBooth = booths.find((b) => b.id === activeBoothId) ?? null

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em] text-navy">
            Sanal Kariyer Fuarı
          </h2>
          <p className="mt-1 text-sm text-muted">
            Şirketlerin dijital stantlarını incele, açık pozisyonları gör ve temsilcilerle birebir görüşme talep et.
          </p>
        </div>
        {canManageBooths && (
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="min-h-11 rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy"
          >
            {showCreateForm ? 'Formu Kapat' : 'Dijital Stant Aç'}
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-line bg-canvas p-3">
          <span className="text-xs font-bold text-muted">Aktif Stant</span>
          <strong className="mt-1 block text-2xl font-extrabold text-brand">
            {booths.filter((b) => b.isActive).length}
          </strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3">
          <span className="text-xs font-bold text-muted">Görüşme Talebi</span>
          <strong className="mt-1 block text-2xl font-extrabold text-navy">{requests.length}</strong>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-3">
          <span className="text-xs font-bold text-muted">Onaylanan Görüşme</span>
          <strong className="mt-1 block text-2xl font-extrabold text-emerald-700">
            {requests.filter((r) => r.status === 'Onaylandı').length}
          </strong>
        </div>
      </div>

      {canManageBooths && showCreateForm && (
        <form onSubmit={handleBoothSubmit} className="mt-5 grid gap-3 rounded-xl border border-line bg-canvas p-4">
          <h3 className="text-sm font-extrabold text-navy">Yeni Dijital Şirket Standı</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Şirket Adı
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
                placeholder="Örn. Turkcell"
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
              />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Sektör
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value as FairSector)}
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold"
              >
                {SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Şehir
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="İstanbul / Bursa"
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Temsilci Ad Soyad
              <input
                value={representativeName}
                onChange={(e) => setRepresentativeName(e.target.value)}
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
              />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Temsilci Unvanı
              <input
                value={representativeTitle}
                onChange={(e) => setRepresentativeTitle(e.target.value)}
                placeholder="Örn. Yetenek Kazanımı Lideri"
                className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
              />
            </label>
          </div>

          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Stant Sloganı
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              required
              placeholder="Örn. Yeni mezun teknoloji programlarımız ve staj fırsatları için buradayız."
              className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
            />
          </label>

          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Açık Roller / Programlar (virgülle ayır)
            <input
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
              className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
            />
          </label>

          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Stant Açıklaması
            <textarea
              rows={2}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Görüşmelerde hangi konulara odaklanacağınızı yazın."
              className="rounded-xl border border-line bg-white p-3 text-sm"
            />
          </label>

          <fieldset>
            <legend className="mb-1.5 text-xs font-extrabold text-navy">Müsait Görüşme Saatleri</legend>
            <div className="flex flex-wrap gap-2">
              {SLOT_OPTIONS.map((slot) => {
                const active = selectedSlots.includes(slot)
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSlot(slot)}
                    className={`min-h-10 rounded-xl border px-3 text-xs font-extrabold ${
                      active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-navy'
                    }`}
                  >
                    {slot}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Görüşme Bağlantısı (İsteğe bağlı)
            <input
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              placeholder="https://meet.kampuskopru.edu.tr/..."
              className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm"
            />
          </label>

          <button
            type="submit"
            className="min-h-11 justify-self-start rounded-xl bg-brand px-5 py-2 text-sm font-extrabold text-white hover:bg-navy"
          >
            Standı Yayınla
          </button>
        </form>
      )}

      <div className="mt-5 grid gap-3 sm:grid-cols-[2fr_1fr]">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Şirket, şehir, temsilci veya pozisyon ara..."
          className="min-h-11 rounded-xl border border-line bg-canvas px-3 text-sm text-navy"
        />
        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="min-h-11 rounded-xl border border-line bg-canvas px-3 text-sm font-semibold text-navy"
        >
          <option value="">Tüm sektörler</option>
          {SECTORS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredBooths.map((booth) => {
          const alreadyRequested = requests.some(
            (r) =>
              r.boothId === booth.id &&
              (r.studentId === currentUserId || r.studentId === 'demo-ogrenci') &&
              r.status !== 'Reddedildi',
          )
          const isOwnerOrAdmin = role === 'Üniversite Yöneticisi' || booth.ownerId === currentUserId

          return (
            <article key={booth.id} className="flex flex-col rounded-xl border border-line p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-navy">{booth.companyName}</h3>
                  <p className="text-xs font-bold text-brand">
                    {booth.sector} · {booth.city}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                    booth.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-muted'
                  }`}
                >
                  {booth.isActive ? 'Açık' : 'Kapalı'}
                </span>
              </div>

              <p className="mt-2.5 text-sm font-semibold text-navy">{booth.tagline}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{booth.about}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {booth.openRoles.map((r) => (
                  <span key={r} className="rounded-full bg-[#eaf2fc] px-2.5 py-0.5 text-xs font-bold text-brand">
                    {r}
                  </span>
                ))}
              </div>

              <p className="mt-3 text-xs font-bold text-muted">
                Temsilci: {booth.representativeName} · {booth.representativeTitle}
              </p>
              <p className="mt-1 text-xs text-muted">
                Saatler: {booth.availableSlots.join(', ') || 'Belirtilmedi'}
              </p>

              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {role === 'Öğrenci' && (
                  <button
                    type="button"
                    disabled={!booth.isActive || alreadyRequested}
                    onClick={() => openRequestModal(booth)}
                    className="min-h-10 flex-1 rounded-xl bg-brand px-3 text-xs font-extrabold text-white hover:bg-navy disabled:bg-slate-100 disabled:text-muted"
                  >
                    {alreadyRequested ? 'Talep Gönderildi' : 'Görüşme Talep Et'}
                  </button>
                )}
                {isOwnerOrAdmin && (
                  <button
                    type="button"
                    onClick={() => onToggleBoothStatus(booth.id)}
                    className="min-h-10 rounded-xl border border-line px-3 text-xs font-extrabold text-brand hover:bg-blue-50"
                  >
                    {booth.isActive ? 'Standı Kapat' : 'Standı Aç'}
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {activeBooth && (
        <form
          onSubmit={submitMeetingRequest}
          className="mt-5 grid gap-3 rounded-xl border border-brand/40 bg-[#f3f8ff] p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-navy">
              {activeBooth.companyName} · Görüşme Talebi ({currentUserName} · {currentUserDepartment})
            </h3>
            <button
              type="button"
              onClick={() => setActiveBoothId(null)}
              className="text-xs font-extrabold text-muted hover:text-navy"
            >
              Kapat
            </button>
          </div>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Saat Seçimi
            <select
              value={preferredSlot}
              onChange={(e) => setPreferredSlot(e.target.value)}
              className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm font-semibold"
            >
              {activeBooth.availableSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Görüşme Konusu / Hedefin
            <textarea
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Örn. Staj başvurusu için hangi projelerimi öne çıkarmalıyım?"
              className="rounded-xl border border-line bg-white p-3 text-sm"
            />
          </label>
          <button
            type="submit"
            className="min-h-11 justify-self-start rounded-xl bg-brand px-4 text-xs font-extrabold text-white hover:bg-navy"
          >
            Talebi Gönder
          </button>
        </form>
      )}

      <div className="mt-6">
        <h3 className="mb-2.5 text-sm font-extrabold text-navy">Fuar Görüşme Talepleri</h3>
        {visibleRequests.length ? (
          <div className="divide-y divide-line rounded-xl border border-line">
            {visibleRequests.map((req) => (
              <div key={req.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-navy">
                    {req.companyName} · {req.preferredSlot}
                  </p>
                  <p className="text-xs text-muted">
                    Öğrenci: {req.studentName} ({req.studentDepartment}) · Temsilci: {req.representativeName}
                  </p>
                  <p className="mt-1 text-xs text-navy">{req.topic}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      req.status === 'Onaylandı'
                        ? 'bg-emerald-50 text-emerald-800'
                        : req.status === 'Reddedildi'
                          ? 'bg-amber-50 text-amber-900'
                          : 'bg-[#eaf2fc] text-brand'
                    }`}
                  >
                    {req.status}
                  </span>
                  {canManageBooths && req.status === 'Beklemede' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onDecideRequest(req.id, 'Onaylandı')}
                        className="min-h-9 rounded-lg bg-brand px-3 text-xs font-extrabold text-white hover:bg-navy"
                      >
                        Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => onDecideRequest(req.id, 'Reddedildi')}
                        className="min-h-9 rounded-lg border border-line px-3 text-xs font-extrabold text-muted hover:bg-canvas"
                      >
                        Reddet
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-line bg-canvas p-4 text-sm text-muted">
            Henüz fuar görüşme talebi bulunmuyor.
          </p>
        )}
      </div>
    </section>
  )
}