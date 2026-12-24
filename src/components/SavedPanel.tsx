import React, { useState } from 'react'
import type { SavedItem, SavedKind } from '../lib/saved'

export const SavedPanel: React.FC<{
  items: SavedItem[]
  onRemove: (kind: SavedKind, id: string) => void
  onOpen: (item: SavedItem) => void
  onClearAll: () => void
}> = ({ items, onRemove, onOpen, onClearAll }) => {
  const [filter, setFilter] = useState<'all' | SavedKind>('all')

  const visible = filter === 'all' ? items : items.filter((x) => x.kind === filter)

  const counts = {
    all: items.length,
    job: items.filter((x) => x.kind === 'job').length,
    event: items.filter((x) => x.kind === 'event').length,
    alumni: items.filter((x) => x.kind === 'alumni').length,
  }

  const badgeLabel = (kind: SavedKind) =>
    kind === 'job' ? 'İlan / Staj' : kind === 'event' ? 'Etkinlik' : 'Mezun'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold">Kaydedilenler</h2>
          <p className="text-sm text-muted">
            Kaydettiğin iş ilanları, stajlar, etkinlikler ve mezun profilleri.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-xl border border-line px-3.5 py-2 text-xs font-extrabold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Listeyi Temizle
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', `Tümü (${counts.all})`],
            ['job', `İlan & Staj (${counts.job})`],
            ['event', `Etkinlikler (${counts.event})`],
            ['alumni', `Mezunlar (${counts.alumni})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
              filter === key
                ? 'border-[#1c5796] bg-[#e8f1fc] text-[#1c5796]'
                : 'border-line bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-6 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
          Bu kategoride henüz kaydedilmiş öğe yok. Mezun profillerinde, etkinliklerde veya iş/staj ilanlarında{' '}
          <strong>Kaydet</strong> butonunu kullanabilirsin.
        </div>
      ) : (
        <div className="grid gap-3">
          {visible.map((item) => (
            <div
              key={`${item.kind}-${item.id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="min-w-0 flex-1 text-left hover:underline"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#e8f1fc] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1c5796]">
                    {badgeLabel(item.kind)}
                  </span>
                  <strong className="text-sm font-extrabold">{item.title}</strong>
                </div>
                {(item.subtitle || item.meta) && (
                  <p className="mt-1 text-xs text-muted">
                    {[item.subtitle, item.meta, item.savedAt ? `Kaydedildi: ${item.savedAt}` : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpen(item)}
                  className="rounded-xl bg-[#1c5796] px-3.5 py-2 text-xs font-extrabold text-white"
                >
                  Aç
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.kind, item.id)}
                  className="rounded-xl border border-line px-3 py-2 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Kaldır
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
