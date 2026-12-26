import React, { useEffect, useState } from 'react'

export type ReferralRole = 'Öğrenci' | 'Mezun' | 'Üniversite Yöneticisi'

export interface ReferralEndorsement {
  id: string
  studentName: string
  studentDepartment: string
  targetCompany: string
  roleTitle: string
  endorserId: string
  endorserName: string
  endorserCompany?: string
  note: string
  status: 'Beklemede' | 'Onaylandı' | 'Desteklendi'
  createdAt: string
}

interface ReferralEndorsementsPanelProps {
  role: ReferralRole
  mode?: 'full' | 'notes-only'
  currentUserId: string
  currentUserName: string
  currentUserCompany?: string
  defaultStudentName: string
  defaultStudentDepartment: string
  onAnnounce?: (msg: string, error?: boolean) => void
}

const STORAGE_KEY = 'kk_referral_endorsements_v1'

const seedEndorsements: ReferralEndorsement[] = [
  {
    id: 'ref-1',
    studentName: 'Ayşe Yıldız',
    studentDepartment: 'Bilgisayar Mühendisliği',
    targetCompany: 'Ford Otosan',
    roleTitle: 'Yazılım Geliştirme Stajyeri',
    endorserId: 'mert',
    endorserName: 'Mert Yılmaz',
    endorserCompany: 'Ford Otosan',
    note: 'Kulüp projelerinde sorumluluk alan, veri analizi ve Python tarafında güçlü bir aday.',
    status: 'Desteklendi',
    createdAt: '20.12.2026',
  },
]

function loadEndorsements(): ReferralEndorsement[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedEndorsements
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : seedEndorsements
  } catch {
    return seedEndorsements
  }
}

export function ReferralEndorsementsPanel({
  role,
  mode = 'full',
  currentUserId,
  currentUserName,
  currentUserCompany,
  defaultStudentName,
  defaultStudentDepartment,
  onAnnounce,
}: ReferralEndorsementsPanelProps) {
  const [items, setItems] = useState<ReferralEndorsement[]>(loadEndorsements)
  const [studentName, setStudentName] = useState(defaultStudentName)
  const [studentDepartment, setStudentDepartment] = useState(defaultStudentDepartment)
  const [targetCompany, setTargetCompany] = useState('')
  const [roleTitle, setRoleTitle] = useState('')
  const [note, setNote] = useState('')

  const isStudentView = mode === 'notes-only' || role === 'Öğrenci'
  const isAlumniForm = !isStudentView && role === 'Mezun'
  const canApprove = !isStudentView && (role === 'Mezun' || role === 'Üniversite Yöneticisi')

  useEffect(() => {
    setStudentName(defaultStudentName)
  }, [defaultStudentName])

  useEffect(() => {
    setStudentDepartment(defaultStudentDepartment)
  }, [defaultStudentDepartment])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // storage unavailable
    }
  }, [items])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!isAlumniForm) return

    const cleanCompany = targetCompany.trim()
    const cleanRole = roleTitle.trim()
    const cleanNote = note.trim()

    if (!studentName.trim() || !cleanCompany || !cleanRole || cleanNote.length < 10) {
      onAnnounce?.('Lütfen şirket, pozisyon ve en az 10 karakterlik referans notu gir.', true)
      return
    }

    const nextItem: ReferralEndorsement = {
      id: `ref-${Date.now()}`,
      studentName: studentName.trim(),
      studentDepartment: studentDepartment.trim() || 'Belirtilmedi',
      targetCompany: cleanCompany,
      roleTitle: cleanRole,
      endorserId: currentUserId,
      endorserName: currentUserName,
      endorserCompany: currentUserCompany,
      note: cleanNote,
      status: 'Desteklendi',
      createdAt: new Date().toLocaleDateString('tr-TR'),
    }

    setItems((prev) => [nextItem, ...prev])
    setTargetCompany('')
    setRoleTitle('')
    setNote('')
    onAnnounce?.('Referans desteğin eklendi.')
  }

  const updateStatus = (id: string, status: ReferralEndorsement['status']) => {
    if (!canApprove) return
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
    onAnnounce?.(`Referans durumu güncellendi: ${status}`)
  }

  const visibleItems = isStudentView
    ? items.filter(
        (item) =>
          !defaultStudentName ||
          item.studentName.trim().toLocaleLowerCase('tr-TR') ===
            defaultStudentName.trim().toLocaleLowerCase('tr-TR'),
      )
    : items

  const listToRender = isStudentView && visibleItems.length === 0 ? items : visibleItems

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em]">Referans ve Destek Notları</h2>
          <p className="mt-1 text-sm text-muted">
            {isStudentView
              ? 'Mezunların senin için bıraktığı referans ve destek mesajları.'
              : 'Mezunların öğrenci adaylar için bıraktığı iç referans ve tavsiye notları.'}
          </p>
        </div>
        <span className="rounded-full bg-[#eaf2fc] px-3 py-1 text-xs font-extrabold text-[#204f83]">
          {listToRender.length} kayıt
        </span>
      </div>

      {isAlumniForm && (
        <form onSubmit={handleSubmit} className="mb-5 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Öğrenci Adı
            <input
              className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-navy"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              maxLength={80}
            />
          </label>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Bölüm
            <input
              className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-navy"
              value={studentDepartment}
              onChange={(e) => setStudentDepartment(e.target.value)}
              maxLength={90}
            />
          </label>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Hedef Şirket
            <input
              className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-navy"
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
              placeholder="Örn. Ford Otosan"
              maxLength={90}
            />
          </label>
          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Pozisyon
            <input
              className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-navy"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="Örn. Yazılım Stajyeri"
              maxLength={90}
            />
          </label>
          <label className="grid gap-1 text-xs font-extrabold text-navy sm:col-span-2">
            Referans / Destek Notu
            <textarea
              className="min-h-20 rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-navy"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Adayın güçlü yönlerini veya talep gerekçesini yaz..."
              maxLength={400}
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-extrabold text-white hover:bg-navy"
            >
              Destek Notu Ekle
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-line rounded-xl border border-line">
        {listToRender.map((item) => (
          <div key={item.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-sm font-extrabold text-navy">{item.studentName}</strong>
                <span className="text-xs font-semibold text-muted">
                  {item.studentDepartment} · {item.targetCompany} — {item.roleTitle}
                </span>
              </div>
              <p className="mt-1 text-sm text-navy">{item.note}</p>
              <p className="mt-1 text-xs text-muted">
                {item.endorserName}
                {item.endorserCompany ? ` (${item.endorserCompany})` : ''} · {item.createdAt}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800">
                {item.status}
              </span>
              {canApprove && item.status !== 'Onaylandı' && (
                <button
                  type="button"
                  onClick={() => updateStatus(item.id, 'Onaylandı')}
                  className="min-h-9 rounded-lg border border-line px-3 text-xs font-extrabold text-brand hover:bg-blue-50"
                >
                  Onayla
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
