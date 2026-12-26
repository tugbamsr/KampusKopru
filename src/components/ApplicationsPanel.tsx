import React, { useMemo, useState } from 'react'

export type ApplicationStatus = 'Beklemede' | 'İnceleniyor' | 'Kabul Edildi' | 'Reddedildi'

export interface ApplicationRecord {
  key: string
  target: string
  title: string
  company: string
  city?: string
  type?: string
  status: ApplicationStatus
  date?: string
  note?: string
  canCancel?: boolean
}

interface Props {
  applications: ApplicationRecord[]
  onOpenJob?: (jobId: string) => void
  onCancel?: (key: string) => void
}

const STATUS_TABS: ('Tümü' | ApplicationStatus)[] = [
  'Tümü',
  'Beklemede',
  'İnceleniyor',
  'Kabul Edildi',
  'Reddedildi',
]

function statusBadgeClass(status: ApplicationStatus) {
  switch (status) {
    case 'Kabul Edildi':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200'
    case 'İnceleniyor':
      return 'bg-sky-50 text-sky-800 border-sky-200'
    case 'Reddedildi':
      return 'bg-rose-50 text-rose-800 border-rose-200'
    default:
      return 'bg-amber-50 text-amber-900 border-amber-200'
  }
}

export const ApplicationsPanel: React.FC<Props> = ({
  applications,
  onOpenJob,
  onCancel,
}) => {
  const [filter, setFilter] = useState<'Tümü' | ApplicationStatus>('Tümü')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const map: Record<ApplicationStatus, number> = {
      Beklemede: 0,
      İnceleniyor: 0,
      'Kabul Edildi': 0,
      Reddedildi: 0,
    }
    for (const app of applications) {
      map[app.status] = (map[app.status] ?? 0) + 1
    }
    return map
  }, [applications])

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return applications.filter((app) => {
      const statusOk = filter === 'Tümü' || app.status === filter
      const textOk =
        !q ||
        `${app.title} ${app.company} ${app.city ?? ''} ${app.note ?? ''}`
          .toLocaleLowerCase('tr-TR')
          .includes(q)
      return statusOk && textOk
    })
  }, [applications, filter, query])

  return (
    <section aria-labelledby="applications-heading" className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 id="applications-heading" className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Başvurularım
          </h1>
          <p className="mt-1 text-sm font-medium text-muted">
            Staj, iş ve vaka çalışması başvurularının güncel durumlarını takip et.
          </p>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="İlan veya şirket ara..."
          aria-label="Başvuruları ara"
          className="min-h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-navy placeholder:text-muted sm:w-64"
        />
      </div>

      {/* Durum özet kartları */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ['Beklemede', 'Beklemede'],
            ['İnceleniyor', 'İnceleniyor'],
            ['Kabul Edildi', 'Kabul Edildi'],
            ['Reddedildi', 'Reddedildi'],
          ] as const
        ).map(([status, label]) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter((prev) => (prev === status ? 'Tümü' : status))}
            aria-pressed={filter === status}
            className={`rounded-2xl border bg-white p-4 text-left transition-colors ${
              filter === status ? 'border-brand ring-2 ring-brand/20' : 'border-line hover:border-brand/40'
            }`}
          >
            <strong className="block text-2xl font-extrabold text-navy">{counts[status]}</strong>
            <span className="mt-1 block text-xs font-bold text-muted">{label}</span>
          </button>
        ))}
      </div>

      {/* Sekme filtreleri */}
      <div role="tablist" aria-label="Başvuru durumları" className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-white p-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            onClick={() => setFilter(tab)}
            className={`min-h-10 rounded-xl px-3.5 text-sm font-extrabold transition-colors ${
              filter === tab
                ? 'bg-[#e8f1fc] text-[#1c5796]'
                : 'text-muted hover:bg-canvas hover:text-navy'
            }`}
          >
            {tab}
            {tab !== 'Tümü' ? ` (${counts[tab]})` : ` (${applications.length})`}
          </button>
        ))}
      </div>

      {/* Başvuru listesi */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-6 text-sm font-semibold text-muted">
          Bu filtreyle eşleşen başvuru bulunamadı.
        </div>
      ) : (
        <div className="divide-y divide-line rounded-2xl border border-line bg-white">
          {filtered.map((app) => (
            <article
              key={app.key}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-extrabold text-navy">{app.title}</h2>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${statusBadgeClass(app.status)}`}
                  >
                    {app.status}
                  </span>
                </div>
                <p className="text-sm font-semibold text-muted">
                  {app.company}
                  {app.city ? ` · ${app.city}` : ''}
                  {app.type ? ` · ${app.type}` : ''}
                  {app.date ? ` · ${app.date}` : ''}
                </p>
                {app.note && (
                  <p className="text-sm text-muted line-clamp-2">{app.note}</p>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {onOpenJob && (
                  <button
                    type="button"
                    onClick={() => onOpenJob(app.target)}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-white px-3.5 text-sm font-extrabold text-brand hover:bg-blue-50"
                  >
                    İlanı Gör
                  </button>
                )}
                {onCancel && app.canCancel && (
                  <button
                    type="button"
                    onClick={() => onCancel(app.key)}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl border border-line bg-white px-3.5 text-sm font-extrabold text-muted hover:bg-canvas hover:text-navy"
                  >
                    İptal Et
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}