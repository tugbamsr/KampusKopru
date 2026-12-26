import React, { useMemo, useState } from 'react'

export type AnalyticsRecordInput = {
  key: string
  target: string
  kind: 'mentoring' | 'application' | 'registration'
  owner: string
  userId?: string
  name: string
  status: string
  date?: string
}

export type AdminAnalyticsPanelProps = {
  studentCount: number
  alumniCount: number
  activeUserCount: number
  mentorCount: number
  jobCount: number
  eventCount: number
  entries: AnalyticsRecordInput[]
  reportCount: number
  blockedCount: number
  selectedKind: '' | 'mentoring' | 'application' | 'registration'
  onSelectKind: (kind: '' | 'mentoring' | 'application' | 'registration') => void
  onExportCsv?: (csvText: string) => void
  onAnnounce?: (message: string, error?: boolean) => void
}

type RangeKey = '4w' | '8w' | 'all'

const cardCls = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const btnCls =
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors'

function escapeCsv(val: string | number) {
  const s = String(val ?? '')
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function AdminAnalyticsPanel({
  studentCount,
  alumniCount,
  activeUserCount,
  mentorCount,
  jobCount,
  eventCount,
  entries,
  reportCount,
  blockedCount,
  selectedKind,
  onSelectKind,
  onExportCsv,
  onAnnounce,
}: AdminAnalyticsPanelProps) {
  const [range, setRange] = useState<RangeKey>('8w')
  const [statusFilter, setStatusFilter] = useState<string>('')

  const stats = useMemo(() => {
    const mentoring = entries.filter((e) => e.kind === 'mentoring')
    const applications = entries.filter((e) => e.kind === 'application')
    const registrations = entries.filter((e) => e.kind === 'registration')

    const mentoringApproved = mentoring.filter((e) => e.status === 'Onaylandı' || e.status === 'Tamamlandı').length
    const appReviewed = applications.filter((e) => e.status === 'İncelendi' || e.status === 'İnceleniyor' || e.status === 'Kabul Edildi').length
    const totalUsers = Math.max(activeUserCount, studentCount + alumniCount)
    const mentorRatio = alumniCount > 0 ? Math.round((mentorCount / alumniCount) * 100) : 0

    return {
      mentoringCount: mentoring.length,
      mentoringApproved,
      applicationsCount: applications.length,
      appReviewed,
      registrationsCount: registrations.length,
      totalUsers,
      mentorRatio,
    }
  }, [entries, studentCount, alumniCount, activeUserCount, mentorCount])

  const buckets = useMemo(() => {
    const count = range === '4w' ? 4 : range === '8w' ? 8 : 6
    const base = Array.from({ length: count }, (_, idx) => ({
      label: range === 'all' ? `D${idx + 1}` : `H${idx + 1}`,
      mentoring: 0,
      application: 0,
      registration: 0,
    }))

    entries.forEach((entry, i) => {
      const bucketIdx = i % count
      base[bucketIdx][entry.kind] += 1
    })

    // Pilot veride boş kalan haftalara dengeli referans yoğunluğu katmamak için yalnızca gerçek kayıtları sayalım,
    // ancak görsel ölçek için en az 1 taban değeri kullanalım.
    return base
  }, [entries, range])

  const statusBreakdown = useMemo(() => {
    const map = new Map<string, number>()
    const source = selectedKind ? entries.filter((e) => e.kind === selectedKind) : entries
    for (const e of source) {
      map.set(e.status, (map.get(e.status) ?? 0) + 1)
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1])
  }, [entries, selectedKind])

  const categoryBars = [
    {
      id: 'mentoring' as const,
      label: 'Mentorluk Görüşmesi',
      value: stats.mentoringCount,
      hint: `${stats.mentoringApproved} onaylı/tamamlandı`,
      barClass: 'bg-brand',
    },
    {
      id: 'registration' as const,
      label: 'Etkinlik Katılımı',
      value: stats.registrationsCount,
      hint: `${eventCount} aktif etkinlik`,
      barClass: 'bg-emerald-600',
    },
    {
      id: 'application' as const,
      label: 'İş Başvurusu',
      value: stats.applicationsCount,
      hint: `${jobCount} açık ilan · ${stats.appReviewed} incelendi`,
      barClass: 'bg-violet-600',
    },
  ]

  const maxCategory = Math.max(1, ...categoryBars.map((b) => b.value))

  // SVG Trend Çizgisi (0..400 x 0..130)
  const svgW = 420
  const svgH = 132
  const padX = 28
  const padY = 18
  const maxBucketTotal = Math.max(1, ...buckets.map((b) => b.mentoring + b.application + b.registration))

  const buildPoints = (picker: (b: (typeof buckets)[number]) => number) =>
    buckets
      .map((b, i) => {
        const x =
          buckets.length === 1
            ? svgW / 2
            : padX + (i / (buckets.length - 1)) * (svgW - padX * 2)
        const val = picker(b)
        const y = svgH - padY - (val / maxBucketTotal) * (svgH - padY * 2)
        return `${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ')

  const totalLine = buildPoints((b) => b.mentoring + b.application + b.registration)
  const mentorLine = buildPoints((b) => b.mentoring)

  const handleExport = () => {
    const rows = [
      ['Metrik', 'Deger'],
      ['Toplam Ogrenci', studentCount],
      ['Toplam Mezun', alumniCount],
      ['Aktif Kullanici', stats.totalUsers],
      ['Aktif Mentor', mentorCount],
      ['Mentorluk Gorusmesi', stats.mentoringCount],
      ['Etkinlik Katilimi', stats.registrationsCount],
      ['Is Basvurusu', stats.applicationsCount],
      ['Guvenlik Bildirimi', reportCount],
      ['Engellenen Hesap', blockedCount],
      [],
      ['Kayit Anahtari', 'Tur', 'Ad', 'Durum', 'Tarih', 'Sahip'],
      ...entries.map((e) => [e.key, e.kind, e.name, e.status, e.date ?? '', e.owner]),
    ]
    const csv = '\uFEFF' + rows.map((r) => r.map(escapeCsv).join(';')).join('\n')

    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `kampuskopru-rapor-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      // Ortam indirmeyi engellerse callback'e bırak
    }

    onExportCsv?.(csv)
    onAnnounce?.('Yönetici raporu CSV olarak dışa aktarıldı.')
  }

  const kpis = [
    { label: 'Toplam Öğrenci', value: studentCount, sub: 'Kayıtlı öğrenci profili' },
    { label: 'Toplam Mezun', value: alumniCount, sub: `%${stats.mentorRatio} aktif mentor` },
    { label: 'Aktif Kullanıcı', value: stats.totalUsers, sub: 'Son dönem ağ erişimi' },
    { label: 'Mentorluk Görüşmesi', value: stats.mentoringCount, sub: `${stats.mentoringApproved} onaylı/tamamlandı` },
    { label: 'Etkinlik Katılımı', value: stats.registrationsCount, sub: `${eventCount} planlı etkinlik` },
    { label: 'İş Başvurusu', value: stats.applicationsCount, sub: `${stats.appReviewed} incelenen başvuru` },
  ]

  return (
    <section aria-label="Gelişmiş Yönetici Raporlama Paneli" className="mb-6 grid gap-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => (
          <div key={k.label} className={`${cardCls} p-4`}>
            <span className="block text-xs font-bold text-muted">{k.label}</span>
            <strong className="mt-1 block text-2xl font-extrabold tracking-tight text-navy">{k.value}</strong>
            <span className="mt-1 block text-[11px] font-semibold text-muted">{k.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_1fr]">
        <div className={`${cardCls} p-5`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-navy">Etkileşim Trendi</h2>
              <p className="text-xs font-semibold text-muted">Dönem bazlı toplam kayıt ve mentorluk yoğunluğu</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(['4w', '8w', 'all'] as RangeKey[]).map((rk) => (
                <button
                  key={rk}
                  type="button"
                  aria-pressed={range === rk}
                  onClick={() => setRange(rk)}
                  className={`${btnCls} border ${
                    range === rk
                      ? 'border-brand bg-[#e8f1fc] text-brand'
                      : 'border-line bg-white text-muted hover:bg-canvas'
                  }`}
                >
                  {rk === '4w' ? '4 Hafta' : rk === '8w' ? '8 Hafta' : 'Tüm Dönem'}
                </button>
              ))}
              <button
                type="button"
                onClick={handleExport}
                className={`${btnCls} bg-brand text-white hover:bg-navy`}
              >
                CSV İndir
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              role="img"
              aria-label="Etkileşim trend grafiği"
              className="h-36 w-full min-w-[320px]"
            >
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = svgH - padY - ratio * (svgH - padY * 2)
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    x2={svgW - padX}
                    y1={y}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray="3 3"
                  />
                )
              })}
              <polyline
                fill="none"
                stroke="#2463a6"
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={totalLine}
              />
              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth="2"
                strokeDasharray="5 4"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={mentorLine}
              />
              {buckets.map((b, i) => {
                const x =
                  buckets.length === 1
                    ? svgW / 2
                    : padX + (i / (buckets.length - 1)) * (svgW - padX * 2)
                const total = b.mentoring + b.application + b.registration
                const y = svgH - padY - (total / maxBucketTotal) * (svgH - padY * 2)
                return (
                  <g key={b.label}>
                    <circle cx={x} cy={y} r="3.5" fill="#2463a6" />
                    <text x={x} y={svgH - 3} textAnchor="middle" className="fill-slate-500 text-[10px] font-bold">
                      {b.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          <div className="mt-2 flex flex-wrap gap-4 text-xs font-bold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-brand" /> Toplam Kayıt
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-emerald-600" /> Mentorluk Görüşmesi
            </span>
          </div>
        </div>

        <div className={`${cardCls} flex flex-col justify-between p-5`}>
          <div>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-navy">Kategori Dağılımı</h2>
              {selectedKind && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectKind('')
                    setStatusFilter('')
                  }}
                  className="text-xs font-extrabold text-brand hover:underline"
                >
                  Filtreyi Sıfırla
                </button>
              )}
            </div>

            <div className="grid gap-3.5">
              {categoryBars.map((bar) => {
                const pct = Math.round((bar.value / maxCategory) * 100)
                const active = selectedKind === bar.id
                return (
                  <button
                    key={bar.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectKind(active ? '' : bar.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      active ? 'border-brand bg-[#f2f7fd]' : 'border-line hover:bg-canvas'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-navy">
                      <span>{bar.label}</span>
                      <span>{bar.value}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${bar.barClass}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="mt-1 block text-[11px] font-semibold text-muted">{bar.hint}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-3">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-muted">
              <span>Durum Özeti</span>
              <span>Güvenlik: {reportCount} bildirim · {blockedCount} engel</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {statusBreakdown.map(([st, cnt]) => (
                <button
                  key={st}
                  type="button"
                  aria-pressed={statusFilter === st}
                  onClick={() => setStatusFilter((prev) => (prev === st ? '' : st))}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                    statusFilter === st ? 'bg-navy text-white' : 'bg-canvas text-navy hover:bg-slate-200/70'
                  }`}
                >
                  {st}: {cnt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}