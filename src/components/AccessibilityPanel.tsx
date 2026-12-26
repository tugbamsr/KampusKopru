import React from 'react'
import {
  DEFAULT_ACCESSIBILITY,
  type AccessibilitySettings,
  type FontScale,
} from '../lib/accessibility'

interface AccessibilityPanelProps {
  settings: AccessibilitySettings
  onChange: (next: AccessibilitySettings) => void
  onAnnounce: (msg: string) => void
}

const SCALE_OPTIONS: { id: FontScale; label: string; sample: string }[] = [
  { id: 'normal', label: 'Standart (%100)', sample: 'Aa' },
  { id: 'large', label: 'Büyük (%112,5)', sample: 'Aa+' },
  { id: 'xlarge', label: 'Çok Büyük (%125)', sample: 'Aa++' },
]

export const AccessibilityPanel: React.FC<AccessibilityPanelProps> = ({
  settings,
  onChange,
  onAnnounce,
}) => {
  const update = (patch: Partial<AccessibilitySettings>, message: string) => {
    onChange({ ...settings, ...patch })
    onAnnounce(message)
  }

  return (
    <section
      aria-labelledby="a11y-heading"
      className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06] dark:bg-slate-900"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="a11y-heading" className="text-xl font-extrabold tracking-tight">
            8. Erişilebilirlik Ayarları
          </h2>
          <p className="mt-1 text-sm text-muted">
            Yazı boyutu, kontrast, klavye kısayolları ve ekran okuyucu bildirimlerini özelleştir.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onChange(DEFAULT_ACCESSIBILITY)
            onAnnounce('Erişilebilirlik ayarları varsayılana sıfırlandı.')
          }}
          className="min-h-11 rounded-xl border border-line px-4 text-sm font-extrabold text-brand hover:bg-blue-50"
        >
          Varsayılana Dön
        </button>
      </div>

      <div className="grid gap-5">
        <fieldset className="grid gap-2">
          <legend className="text-sm font-extrabold">Yazı Boyutu</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {SCALE_OPTIONS.map((opt) => {
              const active = settings.fontScale === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    update({ fontScale: opt.id }, `Yazı boyutu ${opt.label} olarak ayarlandı.`)
                  }
                  className={`flex min-h-12 items-center justify-between rounded-xl border px-4 text-sm font-extrabold transition ${
                    active
                      ? 'border-brand bg-[#eaf2fc] text-brand ring-2 ring-brand/30'
                      : 'border-line bg-white text-navy hover:bg-canvas'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs">{opt.sample}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
            <div>
              <strong className="block text-sm font-extrabold">Yüksek Kontrast Modu</strong>
              <span className="text-xs text-muted">Kenarlıkları ve metin kontrastını artırır.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) =>
                update(
                  { highContrast: e.target.checked },
                  e.target.checked ? 'Yüksek kontrast modu açıldı.' : 'Yüksek kontrast modu kapatıldı.',
                )
              }
              className="size-5 accent-brand"
            />
          </label>

          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
            <div>
              <strong className="block text-sm font-extrabold">Azaltılmış Hareket</strong>
              <span className="text-xs text-muted">Geçiş ve animasyonları en aza indirir.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) =>
                update(
                  { reducedMotion: e.target.checked },
                  e.target.checked ? 'Azaltılmış hareket açıldı.' : 'Azaltılmış hareket kapatıldı.',
                )
              }
              className="size-5 accent-brand"
            />
          </label>

          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
            <div>
              <strong className="block text-sm font-extrabold">Ekran Okuyucu İpuçları</strong>
              <span className="text-xs text-muted">Durum değişikliklerini canlı bölgede duyurur.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.screenReaderHints}
              onChange={(e) =>
                update(
                  { screenReaderHints: e.target.checked },
                  e.target.checked
                    ? 'Ekran okuyucu ipuçları etkin.'
                    : 'Ekran okuyucu ipuçları kapatıldı.',
                )
              }
              className="size-5 accent-brand"
            />
          </label>

          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
            <div>
              <strong className="block text-sm font-extrabold">Klavye Kısayolları</strong>
              <span className="text-xs text-muted">Alt+1 ana içerik, Esc pencere kapatma.</span>
            </div>
            <input
              type="checkbox"
              checked={settings.keyboardShortcuts}
              onChange={(e) =>
                update(
                  { keyboardShortcuts: e.target.checked },
                  e.target.checked ? 'Klavye kısayolları açıldı.' : 'Klavye kısayolları kapatıldı.',
                )
              }
              className="size-5 accent-brand"
            />
          </label>
        </div>

        <div className="rounded-xl border border-line bg-canvas p-4 text-xs text-muted">
          <strong className="block text-sm font-extrabold text-navy">Klavye ile Gezinme Rehberi</strong>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-mono">Tab</kbd> / <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-mono">Shift+Tab</kbd>: Odaklanabilir öğeler arasında gez.</li>
            <li><kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-mono">Alt + 1</kbd>: Doğrudan ana içeriğe atla.</li>
            <li><kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-mono">Esc</kbd>: Açık pencereyi veya mobil menüyü kapat.</li>
          </ul>
        </div>
      </div>
    </section>
  )
}