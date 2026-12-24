import React, { useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'contrast'

export const SettingsPanel: React.FC<{
  reviewCount: number
  messageCount: number
  onClearLocal: () => void
  onAnnounce: (msg: string) => void
}> = ({ reviewCount, messageCount, onClearLocal, onAnnounce }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const v = localStorage.getItem('kk_theme')
      return v === 'dark' || v === 'contrast' ? v : 'light'
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('kk_theme', theme)
      document.documentElement.dataset.theme = theme
      document.documentElement.classList.toggle('dark', theme === 'dark')
    } catch {}
  }, [theme])

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold">Ayarlar ve Görünüm</h2>
        <p className="text-sm text-muted">
          Ekran modu, kontrast ve yerel yedek tanılamasını yönet.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <button
          type="button"
          aria-pressed={theme === 'light'}
          onClick={() => { setTheme('light'); onAnnounce('Açık mod aktif.') }}
          className={`rounded-2xl border border-line bg-surface p-4 text-left ${theme === 'light' ? 'ring-2 ring-brand' : ''}`}
        >
          <strong className="block text-base font-extrabold">Açık Mod (Beyaz)</strong>
          <span className="text-xs text-muted">Varsayılan kampüs teması</span>
        </button>

        <button
          type="button"
          aria-pressed={theme === 'dark'}
          onClick={() => { setTheme('dark'); onAnnounce('Karanlık mod aktif.') }}
          className={`rounded-2xl border border-line bg-surface p-4 text-left ${theme === 'dark' ? 'ring-2 ring-brand' : ''}`}
        >
          <strong className="block text-base font-extrabold">Karanlık Mod (Siyah)</strong>
          <span className="text-xs text-muted">Gece ve sunum ekranı</span>
        </button>

        <button
          type="button"
          aria-pressed={theme === 'contrast'}
          onClick={() => { setTheme('contrast'); onAnnounce('Yüksek kontrast aktif.') }}
          className={`rounded-2xl border border-line bg-surface p-4 text-left ${theme === 'contrast' ? 'ring-2 ring-brand' : ''}`}
        >
          <strong className="block text-base font-extrabold">Yüksek Kontrast</strong>
          <span className="text-xs text-muted">Okunabilirlik modu</span>
        </button>
      </div>

      <div className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <h3 className="text-sm font-extrabold">Ekran Hata ve Yedek Durumu</h3>
        <p className="text-sm text-muted">
          Yerel yedekler: <strong>{reviewCount}</strong> değerlendirme, <strong>{messageCount}</strong> mesaj.
          Beyaz/siyah ekran oluşursa ReviewErrorBoundary devreye girer.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onClearLocal}
            className="rounded-xl border border-line px-4 py-2 text-sm font-bold hover:bg-canvas"
          >
            Yerel Yedekleri Temizle
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl border border-line px-4 py-2 text-sm font-bold hover:bg-canvas"
          >
            Sayfayı Yenile
          </button>
        </div>
      </div>
    </div>
  )
}
