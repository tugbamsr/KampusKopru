import React, { useEffect, useMemo, useState } from 'react'

export type CalendarItemKind = 'coffee' | 'event' | 'meeting'

export interface CalendarItem {
  id: string
  dateKey: string // YYYY-MM-DD
  timeLabel?: string
  title: string
  subtitle?: string
  status?: string
  kind: CalendarItemKind
  sourceId?: string
  editable?: boolean
}

interface Props {
  items: CalendarItem[]
  onAddMeeting: (input: { dateKey: string; timeLabel: string; title: string; subtitle: string }) => void
  onDeleteMeeting: (id: string) => void
  onOpenSource?: (kind: CalendarItemKind, sourceId: string) => void
}

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

const KIND_META: Record<CalendarItemKind, { label: string; badgeClass: string; dotClass: string }> = {
  coffee: {
    label: 'Kahve Molası',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  event: {
    label: 'Etkinlik',
    badgeClass: 'bg-blue-50 text-blue-900 border-blue-200',
    dotClass: 'bg-blue-600',
  },
  meeting: {
    label: 'Görüşme',
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    dotClass: 'bg-emerald-600',
  },
}

function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function CalendarPanel({ items, onAddMeeting, onDeleteMeeting, onOpenSource }: Props) {
  const today = useMemo(() => new Date(), [])
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedKey, setSelectedKey] = useState<string>(() => toDateKey(today))
  const [filter, setFilter] = useState<'all' | CalendarItemKind>('all')

  const [title, setTitle] = useState('')
  const [timeLabel, setTimeLabel] = useState('15:00')
  const [subtitle, setSubtitle] = useState('')

  const filteredItems = useMemo(
    () => (filter === 'all' ? items : items.filter((it) => it.kind === filter)),
    [items, filter],
  )

  const itemsByDate = useMemo(() => {
    const map = new Map<string, CalendarItem[]>()
    for (const item of filteredItems) {
      const list = map.get(item.dateKey) ?? []
      list.push(item)
      map.set(item.dateKey, list)
    }
    return map
  }, [filteredItems])

  const monthCells = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const firstDay = new Date(year, month, 1)
    const offset = (firstDay.getDay() + 6) % 7 // Pazartesi = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells: { dateKey: string; day: number; inMonth: boolean }[] = []
    for (let i = 0; i < offset; i++) {
      const d = new Date(year, month, 1 - (offset - i))
      cells.push({ dateKey: toDateKey(d), day: d.getDate(), inMonth: false })
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day)
      cells.push({ dateKey: toDateKey(d), day, inMonth: true })
    }
    while (cells.length % 7 !== 0) {
      const d = new Date(year, month, daysInMonth + (cells.length - offset - daysInMonth) + 1)
      cells.push({ dateKey: toDateKey(d), day: d.getDate(), inMonth: false })
    }
    return cells
  }, [cursor])

  const selectedItems = itemsByDate.get(selectedKey) ?? []
  const todayKey = toDateKey(today)

  const upcomingItems = useMemo(() => {
    return [...filteredItems]
      .filter((it) => it.dateKey >= todayKey)
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey) || (a.timeLabel ?? '').localeCompare(b.timeLabel ?? ''))
      .slice(0, 6)
  }, [filteredItems, todayKey])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onAddMeeting({
      dateKey: selectedKey,
      timeLabel: timeLabel.trim() || '09:00',
      title: trimmed,
      subtitle: subtitle.trim(),
    })
    setTitle('')
    setSubtitle('')
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">Kişisel Takvimim</h1>
          <p className="mt-1 text-sm font-medium text-muted">
            Kahve Molası randevuları, kayıtlı etkinlikler ve yaklaşan görüşmeler tek takvimde.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Takvim filtresi">
          {(
            [
              ['all', 'Tümü'],
              ['coffee', 'Kahve Molası'],
              ['event', 'Etkinlik'],
              ['meeting', 'Görüşme'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-10 rounded-xl border px-3.5 text-sm font-extrabold transition-colors ${
                filter === key
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-white text-navy hover:bg-canvas'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* Ay Görünümü */}
        <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_2px_8px_#142d4e06] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-navy">
              {new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' }).format(cursor)}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const now = new Date()
                  setCursor(new Date(now.getFullYear(), now.getMonth(), 1))
                  setSelectedKey(toDateKey(now))
                }}
                className="min-h-9 rounded-lg border border-line bg-white px-3 text-xs font-extrabold text-brand hover:bg-blue-50"
              >
                Bugün
              </button>
              <button
                type="button"
                aria-label="Önceki ay"
                onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
                className="grid size-9 place-items-center rounded-lg border border-line bg-white text-navy hover:bg-canvas"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Sonraki ay"
                onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
                className="grid size-9 place-items-center rounded-lg border border-line bg-white text-navy hover:bg-canvas"
              >
                ›
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-extrabold text-muted">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-2">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell) => {
              const dayItems = itemsByDate.get(cell.dateKey) ?? []
              const isSelected = cell.dateKey === selectedKey
              const isToday = cell.dateKey === todayKey
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedKey(cell.dateKey)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[68px] flex-col items-start justify-between rounded-xl border p-2 text-left transition-colors ${
                    isSelected
                      ? 'border-brand bg-[#eef5fe] ring-1 ring-brand'
                      : cell.inMonth
                        ? 'border-line bg-white hover:bg-canvas'
                        : 'border-transparent bg-canvas/60 text-muted/60'
                  }`}
                >
                  <span
                    className={`inline-flex size-6 items-center justify-center rounded-full text-xs font-extrabold ${
                      isToday ? 'bg-brand text-white' : ''
                    }`}
                  >
                    {cell.day}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {dayItems.slice(0, 3).map((it) => (
                      <span
                        key={it.id}
                        className={`size-2 rounded-full ${KIND_META[it.kind].dotClass}`}
                        title={it.title}
                      />
                    ))}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Seçili Gün + Görüşme Ekleme + Yaklaşanlar */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
            <h2 className="text-base font-extrabold text-navy">Seçili Gün: {selectedKey}</h2>

            {selectedItems.length === 0 ? (
              <p className="mt-3 rounded-xl bg-canvas p-3.5 text-sm font-medium text-muted">
                Bu gün için kayıtlı randevu, etkinlik veya görüşme yok.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {selectedItems.map((it) => {
                  const meta = KIND_META[it.kind]
                  return (
                    <li key={it.id} className="rounded-xl border border-line bg-canvas/50 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                        {it.timeLabel && <span className="text-xs font-bold text-muted">{it.timeLabel}</span>}
                      </div>
                      <p className="mt-1.5 text-sm font-extrabold text-navy">{it.title}</p>
                      {it.subtitle && <p className="text-xs font-medium text-muted">{it.subtitle}</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {it.status && (
                          <span className="text-xs font-bold text-brand">Durum: {it.status}</span>
                        )}
                        {onOpenSource && it.sourceId && it.kind !== 'meeting' && (
                          <button
                            type="button"
                            onClick={() => onOpenSource(it.kind, it.sourceId!)}
                            className="text-xs font-extrabold text-brand hover:underline"
                          >
                            Detayı Aç
                          </button>
                        )}
                        {it.editable && (
                          <button
                            type="button"
                            onClick={() => onDeleteMeeting(it.id)}
                            className="ml-auto text-xs font-extrabold text-red-700 hover:underline"
                          >
                            Sil
                          </button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-line pt-4">
              <p className="text-sm font-extrabold text-navy">Yaklaşan Görüşme / Hatırlatıcı Ekle</p>
              <div className="grid gap-2.5 sm:grid-cols-[1fr_110px]">
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn. Teknik mülakat veya mentor takip"
                  className="min-h-10 rounded-xl border border-line bg-white px-3 text-sm text-navy"
                />
                <input
                  type="time"
                  value={timeLabel}
                  onChange={(e) => setTimeLabel(e.target.value)}
                  className="min-h-10 rounded-xl border border-line bg-white px-3 text-sm text-navy"
                />
              </div>
              <input
                type="text"
                maxLength={160}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Not veya bağlantı (isteğe bağlı)"
                className="min-h-10 w-full rounded-xl border border-line bg-white px-3 text-sm text-navy"
              />
              <button
                type="submit"
                className="min-h-10 rounded-xl bg-brand px-4 text-sm font-extrabold text-white hover:bg-navy"
              >
                Takvime Ekle
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
            <h2 className="text-base font-extrabold text-navy">Yaklaşan Planlar</h2>
            {upcomingItems.length === 0 ? (
              <p className="mt-2 text-sm text-muted">İleri tarihli plan bulunmuyor.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {upcomingItems.map((it) => (
                  <li key={it.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-extrabold text-navy">{it.title}</p>
                      <p className="text-xs text-muted">
                        {it.dateKey}
                        {it.timeLabel ? ` · ${it.timeLabel}` : ''}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-extrabold ${KIND_META[it.kind].badgeClass}`}>
                      {KIND_META[it.kind].label}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}