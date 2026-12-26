import React, { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  CooperationApplication,
  CooperationKind,
  CooperationPosting,
} from '../lib/industryCooperation'

const KINDS: CooperationKind[] = ['Vaka Çalışması', 'Proje Desteği', 'Staj Programı']

interface Props {
  postings: CooperationPosting[]
  applications: CooperationApplication[]
  currentUserId: string
  currentUserName: string
  currentUserDepartment: string
  canPublish: boolean
  onCreatePosting: (input: {
    companyName: string
    companyCity: string
    contactEmail: string
    kind: CooperationKind
    title: string
    summary: string
    deliverables: string
    supportBudget?: string
    deadline: string
  }) => void
  onApplyPosting: (postingId: string, pitch: string) => void
  onToggleStatus: (postingId: string) => void
}

export function IndustryCooperationPanel({
  postings,
  applications,
  currentUserId,
  currentUserName,
  currentUserDepartment,
  canPublish,
  onCreatePosting,
  onApplyPosting,
  onToggleStatus,
}: Props) {
  const [kindFilter, setKindFilter] = useState<'Tümü' | CooperationKind>('Tümü')
  const [showForm, setShowForm] = useState(false)
  const [activeApplyId, setActiveApplyId] = useState<string | null>(null)
  const [pitch, setPitch] = useState('')
  const [formError, setFormError] = useState('')

  const [companyName, setCompanyName] = useState('')
  const [companyCity, setCompanyCity] = useState('İstanbul')
  const [contactEmail, setContactEmail] = useState('')
  const [kind, setKind] = useState<CooperationKind>('Vaka Çalışması')
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [deliverables, setDeliverables] = useState('')
  const [supportBudget, setSupportBudget] = useState('')
  const [deadline, setDeadline] = useState('2027-03-15')

  const filtered = useMemo(
    () => (kindFilter === 'Tümü' ? postings : postings.filter((p) => p.kind === kindFilter)),
    [postings, kindFilter],
  )

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError('')
    if (companyName.trim().length < 2 || title.trim().length < 4 || summary.trim().length < 10) {
      setFormError('Şirket adı, ilan başlığı ve özet alanlarını eksiksiz doldur.')
      return
    }
    onCreatePosting({
      companyName: companyName.trim(),
      companyCity: companyCity.trim() || 'Diğer',
      contactEmail: contactEmail.trim() || 'isbirligi@sirket.com.tr',
      kind,
      title: title.trim(),
      summary: summary.trim(),
      deliverables: deliverables.trim() || 'Proje raporu ve sunum',
      supportBudget: supportBudget.trim() || undefined,
      deadline,
    })
    setCompanyName('')
    setContactEmail('')
    setTitle('')
    setSummary('')
    setDeliverables('')
    setSupportBudget('')
    setShowForm(false)
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold tracking-[-.035em]">Üniversite–Sektör İş Birliği İlanları</h2>
          <p className="mt-1 text-sm text-muted">
            Şirketlerin açtığı vaka çalışmaları, proje destekleri ve staj programlarını incele veya yeni çağrı yayınla.
          </p>
        </div>
        {canPublish && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy"
          >
            {showForm ? 'Formu Kapat' : '+ İş Birliği İlanı Oluştur'}
          </button>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(['Tümü', ...KINDS] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={kindFilter === tab}
            onClick={() => setKindFilter(tab)}
            className={`min-h-10 rounded-xl px-3.5 text-sm font-extrabold ${
              kindFilter === tab
                ? 'bg-[#e8f1fc] text-[#1c5796]'
                : 'border border-line bg-white text-muted hover:bg-canvas'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {showForm && canPublish && (
        <form onSubmit={handleSubmit} className="mb-5 grid gap-3 rounded-2xl border border-line bg-canvas p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-sm font-extrabold">
              Şirket Adı
              <input className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required placeholder="Örn. Arçelik" />
            </label>
            <label className="grid gap-1 text-sm font-extrabold">
              Şehir
              <input className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" value={companyCity} onChange={(e) => setCompanyCity(e.target.value)} placeholder="İstanbul" />
            </label>
            <label className="grid gap-1 text-sm font-extrabold">
              İş Birliği Türü
              <select className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" value={kind} onChange={(e) => setKind(e.target.value as CooperationKind)}>
                {KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-extrabold">
              İlan Başlığı
              <input className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Örn. Akıllı Enerji Vaka Çalışması" />
            </label>
            <label className="grid gap-1 text-sm font-extrabold">
              İletişim E-postası & Son Başvuru
              <div className="grid grid-cols-2 gap-2">
                <input className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="ik@sirket.com" />
                <input className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
            </label>
          </div>
          <label className="grid gap-1 text-sm font-extrabold">
            Kapsam ve Hedef
            <textarea className="rounded-xl border border-line bg-white p-3 text-sm" rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} required placeholder="Öğrencilerden beklenen çıktı ve iş birliği çerçevesi" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-extrabold">
              Beklenen Çıktılar
              <input className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" value={deliverables} onChange={(e) => setDeliverables(e.target.value)} placeholder="Prototip, sunum, teknik rapor" />
            </label>
            <label className="grid gap-1 text-sm font-extrabold">
              Destek / Burs / Kaynak (İsteğe bağlı)
              <input className="min-h-11 rounded-xl border border-line bg-white px-3 text-sm" value={supportBudget} onChange={(e) => setSupportBudget(e.target.value)} placeholder="Örn. Bulut kredisi, mentorluk" />
            </label>
          </div>
          {formError && <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="min-h-11 rounded-xl border border-line bg-white px-4 text-sm font-extrabold text-navy">İptal</button>
            <button type="submit" className="min-h-11 rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-navy">İlanı Yayınla</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((item) => {
          const itemApps = applications.filter((a) => a.postingId === item.id)
          const alreadyApplied = itemApps.some((a) => a.applicantId === currentUserId)
          const isOwner = item.createdById === currentUserId
          return (
            <article key={item.id} className="flex flex-col rounded-2xl border border-line bg-white p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#eaf2fc] px-2.5 py-1 text-xs font-extrabold text-[#204f83]">{item.kind}</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${item.status === 'Açık' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>
                  {item.status}
                </span>
              </div>
              <h3 className="font-extrabold text-navy">{item.title}</h3>
              <p className="mt-0.5 text-sm font-bold text-brand">{item.companyName} · {item.companyCity}</p>
              <p className="mt-2 text-sm text-muted">{item.summary}</p>
              <p className="mt-2 text-xs font-semibold text-navy">Çıktı: {item.deliverables}</p>
              {item.supportBudget && <p className="mt-1 text-xs font-semibold text-emerald-800">Destek: {item.supportBudget}</p>}
              <p className="mt-2 text-xs text-muted">Son Başvuru: {item.deadline} · {itemApps.length} başvuru</p>

              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                {item.status === 'Açık' && !alreadyApplied && (
                  <button
                    type="button"
                    onClick={() => { setActiveApplyId(item.id); setPitch('') }}
                    className="min-h-10 flex-1 rounded-xl bg-brand px-3 text-xs font-extrabold text-white hover:bg-navy"
                  >
                    Başvur
                  </button>
                )}
                {alreadyApplied && (
                  <span className="inline-flex min-h-10 items-center rounded-xl bg-emerald-50 px-3 text-xs font-extrabold text-emerald-800">
                    Başvuruldu
                  </span>
                )}
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => onToggleStatus(item.id)}
                    className="min-h-10 rounded-xl border border-line px-3 text-xs font-extrabold text-navy hover:bg-canvas"
                  >
                    {item.status === 'Açık' ? 'Kapat' : 'Yeniden Aç'}
                  </button>
                )}
              </div>

              {activeApplyId === item.id && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!pitch.trim()) return
                    onApplyPosting(item.id, pitch.trim())
                    setActiveApplyId(null)
                    setPitch('')
                  }}
                  className="mt-3 grid gap-2 border-t border-line pt-3"
                >
                  <p className="text-xs font-bold text-muted">{currentUserName} ({currentUserDepartment})</p>
                  <textarea
                    className="rounded-xl border border-line p-2 text-xs"
                    rows={2}
                    required
                    value={pitch}
                    onChange={(e) => setPitch(e.target.value)}
                    placeholder="Kısa motivasyon veya ekip önerin"
                  />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setActiveApplyId(null)} className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-bold">Vazgeç</button>
                    <button type="submit" className="rounded-lg bg-brand px-3 py-1.5 text-xs font-extrabold text-white">Gönder</button>
                  </div>
                </form>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}