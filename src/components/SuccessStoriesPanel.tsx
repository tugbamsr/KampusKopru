import React, { useMemo, useState } from 'react'
import type { StoryCategory, SuccessStory } from '../lib/successStories'

const CATEGORIES: StoryCategory[] = [
  'Kariyer Geçişi',
  'İlk İş / Staj',
  'Girişimcilik',
  'Yüksek Lisans / Akademi',
]

type Props = {
  stories: SuccessStory[]
  currentUserId: string
  defaultAuthorName: string
  defaultDepartment: string
  defaultCompany?: string
  defaultCity?: string
  canPublish: boolean
  savedIds: string[]
  onCreateStory: (input: {
    category: StoryCategory
    title: string
    excerpt: string
    body: string
    takeaway: string
    highlights: string[]
    company: string
    city: string
    gradYear: number
  }) => void
  onToggleLike: (storyId: string) => void
  onToggleSaveStory: (story: SuccessStory) => void
  onOpenAuthor: (authorId: string) => void
  onBookMentor: (authorId: string) => void
}

const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const field = 'min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy placeholder:text-muted'
const btnPrimary = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy'
const btnOutline = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-extrabold text-brand hover:bg-blue-50'

export function SuccessStoriesPanel({
  stories,
  currentUserId,
  defaultAuthorName,
  defaultDepartment,
  defaultCompany = '',
  defaultCity = 'İstanbul',
  canPublish,
  savedIds,
  onCreateStory,
  onToggleLike,
  onToggleSaveStory,
  onOpenAuthor,
  onBookMentor,
}: Props) {
  const [category, setCategory] = useState<'' | StoryCategory>('')
  const [query, setQuery] = useState('')
  const [composerOpen, setComposerOpen] = useState(false)
  const [activeStory, setActiveStory] = useState<SuccessStory | null>(null)

  const [title, setTitle] = useState('')
  const [formCategory, setFormCategory] = useState<StoryCategory>('Kariyer Geçişi')
  const [company, setCompany] = useState(defaultCompany)
  const [city, setCity] = useState(defaultCity)
  const [gradYear, setGradYear] = useState(String(new Date().getFullYear() - 2))
  const [excerpt, setExcerpt] = useState('')
  const [body, setBody] = useState('')
  const [takeaway, setTakeaway] = useState('')
  const [highlightsText, setHighlightsText] = useState('Mentorluk, Staj, Portfolyo')
  const [formError, setFormError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return stories.filter((s) => {
      const matchCat = !category || s.category === category
      const matchQ =
        !q ||
        `${s.title} ${s.authorName} ${s.authorCompany} ${s.department} ${s.excerpt} ${s.highlights.join(' ')}`
          .toLocaleLowerCase('tr-TR')
          .includes(q)
      return matchCat && matchQ
    })
  }, [stories, category, query])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (title.trim().length < 6 || body.trim().length < 30 || takeaway.trim().length < 8) {
      setFormError('Başlık en az 6, hikâye metni en az 30 ve öğrenciye not en az 8 karakter olmalı.')
      return
    }
    const yearNum = Number(gradYear)
    const highlights = highlightsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 4)

    onCreateStory({
      category: formCategory,
      title: title.trim(),
      excerpt: excerpt.trim() || body.trim().slice(0, 140),
      body: body.trim(),
      takeaway: takeaway.trim(),
      highlights: highlights.length ? highlights : [formCategory],
      company: company.trim() || 'Bağımsız / Danışman',
      city: city.trim() || 'İstanbul',
      gradYear: Number.isInteger(yearNum) && yearNum >= 1980 ? yearNum : 2022,
    })
    setTitle('')
    setExcerpt('')
    setBody('')
    setTakeaway('')
    setComposerOpen(false)
  }

  return (
    <section className="grid gap-5" aria-label="Mezun Başarı Hikâyeleri">
      <div className={`${card} flex flex-wrap items-center justify-between gap-4 p-5`}>
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-navy">Mezun Başarı Hikâyeleri</h2>
          <p className="mt-1 text-sm text-muted">
            Mezunların kariyer kırılmaları, staj dönüşümleri ve üniversite notlarından ilham al.
          </p>
        </div>
        {canPublish && (
          <button
            type="button"
            className={btnPrimary}
            onClick={() => setComposerOpen((prev) => !prev)}
          >
            {composerOpen ? 'Formu Kapat' : 'Hikâyeni Paylaş'}
          </button>
        )}
      </div>

      {canPublish && composerOpen && (
        <form onSubmit={handleSubmit} className={`${card} grid gap-4 p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-navy">Yeni Başarı Hikâyesi</h3>
            <span className="text-xs font-bold text-muted">
              Yazar: {defaultAuthorName} · {defaultDepartment}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-1 text-xs font-extrabold text-navy lg:col-span-2">
              Başlık
              <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Örn. İlk veri analitiği rolüme nasıl hazırlandım?" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Kategori
              <select className={field} value={formCategory} onChange={(e) => setFormCategory(e.target.value as StoryCategory)}>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Mezuniyet Yılı
              <input className={field} type="number" value={gradYear} onChange={(e) => setGradYear(e.target.value)} min={1980} max={2030} />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Şirket / Kurum
              <input className={field} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Örn. Trendyol" />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Şehir
              <input className={field} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Örn. İstanbul" />
            </label>
          </div>

          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Kısa Özet
            <input className={field} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} placeholder="Kartta görünecek 1–2 cümlelik özet" />
          </label>

          <label className="grid gap-1 text-xs font-extrabold text-navy">
            Hikâye & Üniversite Deneyimi
            <textarea className={field} rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Hangi adımları attın, hangi hatalardan öğrendin?" />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Öğrencilere Tek Cümlelik Tavsiye
              <input className={field} value={takeaway} onChange={(e) => setTakeaway(e.target.value)} placeholder="Örn. Kulüp projelerini metriklerle anlat." />
            </label>
            <label className="grid gap-1 text-xs font-extrabold text-navy">
              Etiketler (virgülle ayır)
              <input className={field} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
            </label>
          </div>

          {formError && (
            <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" className={btnOutline} onClick={() => setComposerOpen(false)}>Vazgeç</button>
            <button type="submit" className={btnPrimary}>Hikâyeyi Yayınla</button>
          </div>
        </form>
      )}

      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`min-h-10 rounded-xl px-3 text-xs font-extrabold ${category === '' ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`}
          >
            Tümü ({stories.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-10 rounded-xl px-3 text-xs font-extrabold ${category === cat ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <input
          className={`${field} sm:w-64`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Başlık, mezun veya şirket ara..."
        />
      </div>

      {filtered.length === 0 ? (
        <p className={`${card} p-5 text-sm font-semibold text-muted`}>
          Seçili filtrelerle eşleşen başarı hikâyesi bulunamadı.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((story) => {
            const liked = story.likedBy.includes(currentUserId)
            const saved = savedIds.includes(story.id)
            return (
              <article key={story.id} className={`${card} flex flex-col p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="rounded-full bg-[#eaf2fc] px-2.5 py-1 text-brand">{story.category}</span>
                  <span className="text-muted">{story.readMinutes} dk okuma · {story.gradYear}</span>
                </div>

                <h3 className="mt-3 text-base font-extrabold leading-snug text-navy">{story.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{story.excerpt}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {story.highlights.map((tag) => (
                    <span key={tag} className="rounded-lg bg-canvas px-2 py-0.5 text-[11px] font-bold text-muted">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-line bg-canvas/70 p-3 text-xs font-semibold text-navy">
                  “{story.takeaway}”
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenAuthor(story.authorId)}
                    className="text-left hover:underline"
                  >
                    <strong className="block font-extrabold text-navy">{story.authorName}</strong>
                    <span className="text-muted">{story.authorRole} · {story.authorCompany}</span>
                  </button>
                  <span className="text-muted">{story.authorCity}</span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button type="button" className={btnPrimary} onClick={() => setActiveStory(story)}>
                    Hikâyeyi Oku
                  </button>
                  <button
                    type="button"
                    className={`${btnOutline} ${liked ? 'border-brand bg-blue-50' : ''}`}
                    onClick={() => onToggleLike(story.id)}
                  >
                    ♥ {story.likedBy.length}
                  </button>
                  <button
                    type="button"
                    className={`${btnOutline} ${saved ? 'border-amber-500 text-amber-900' : ''}`}
                    onClick={() => onToggleSaveStory(story)}
                  >
                    {saved ? 'Kaydedildi' : 'Kaydet'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {activeStory && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveStory(null)
          }}
        >
          <div className="max-h-[86dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-[#eaf2fc] px-2.5 py-1 text-xs font-extrabold text-brand">
                  {activeStory.category} · {activeStory.gradYear}
                </span>
                <h3 className="mt-2 text-xl font-extrabold text-navy">{activeStory.title}</h3>
                <p className="mt-1 text-sm font-semibold text-muted">
                  {activeStory.authorName} · {activeStory.authorRole}, {activeStory.authorCompany} ({activeStory.authorCity})
                </p>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setActiveStory(null)}
                className="grid size-10 place-items-center rounded-xl text-muted hover:bg-canvas"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed text-navy">
              {activeStory.body.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-[#dce9f8] bg-[#eef5fe] p-4 text-sm font-bold text-navy">
              Öğrencilere Not: {activeStory.takeaway}
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className={btnOutline}
                onClick={() => {
                  const id = activeStory.authorId
                  setActiveStory(null)
                  onBookMentor(id)
                }}
              >
                Kahve Molası İste
              </button>
              <button type="button" className={btnPrimary} onClick={() => setActiveStory(null)}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}