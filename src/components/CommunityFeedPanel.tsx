import React, { useEffect, useMemo, useState } from 'react'

export type PostCategory = 'Staj Deneyimi' | 'Mülakat Notu' | 'Kariyer Geçişi' | 'Soru & Tartışma'

export type CommunityComment = {
  id: string
  authorName: string
  authorRole: string
  body: string
  createdAt: string
}

export type CommunityPost = {
  id: string
  authorId: string
  authorName: string
  authorRole: string
  authorMeta: string
  category: PostCategory
  title: string
  body: string
  tags: string[]
  createdAt: string
  likedByMe: boolean
  likesCount: number
  comments: CommunityComment[]
}

const STORAGE_KEY = 'kampuskopru-community-posts-v1'

const SEED_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    authorId: 'elif',
    authorName: 'Elif Kaya',
    authorRole: 'Mezun',
    authorMeta: 'Ürün Yöneticisi · Trendyol · İstanbul',
    category: 'Kariyer Geçişi',
    title: 'Mühendislikten ürün yönetimine geçerken portföyde neye baktım?',
    body: 'İlk ürün mülakatlarında kod veya unvan kadar karar alma gerekçesi öne çıkıyor. Stajda ya da kulüp projelerinde “hangi metriği neden değiştirdik” sorusuna 2 dakikalık net bir yanıt hazırlamak fark yaratıyor.',
    tags: ['Ürün Yönetimi', 'Mülakat', 'Marmara'],
    createdAt: '2 gün önce',
    likedByMe: false,
    likesCount: 14,
    comments: [
      {
        id: 'c-1',
        authorName: 'Mert Yılmaz',
        authorRole: 'Mezun',
        body: 'Teknik ekiplerle çalışırken A/B test sonucunu iş çıktısına bağlayan adaylar hep bir adım önde.',
        createdAt: '1 gün önce',
      },
    ],
  },
  {
    id: 'post-2',
    authorId: 'mert',
    authorName: 'Mert Yılmaz',
    authorRole: 'Mezun',
    authorMeta: 'Yazılım Mühendisi · Ford Otosan · Kocaeli',
    category: 'Staj Deneyimi',
    title: 'Saha/üretim yazılımı stajında ilk haftayı verimli geçirme notları',
    body: 'Ortam kurulumu ve log okuma alışkanlığı ilk 3 günde çözülürse geri kalan haftalarda gerçek task almak çok daha kolay oluyor. Soru sormadan önce denediğiniz komutları not edin.',
    tags: ['Staj', 'Kocaeli', 'Backend'],
    createdAt: '4 gün önce',
    likedByMe: true,
    likesCount: 21,
    comments: [],
  },
  {
    id: 'post-3',
    authorId: 'demo-ogrenci',
    authorName: 'Ayşe Yıldız',
    authorRole: 'Öğrenci',
    authorMeta: '3. Sınıf · Bilgisayar Mühendisliği',
    category: 'Soru & Tartışma',
    title: 'Kahve Molası öncesi mezunlara hangi 2 soruyu sormak en verimli?',
    body: '15–20 dakikalık görüşmelerde genel tavsiye yerine “benim yerimde olsaydın önümüzdeki 30 günde neyi önceliklendirirdin” sorusu daha somut geri dönüş veriyor.',
    tags: ['Kahve Molası', 'Mentorluk'],
    createdAt: '6 gün önce',
    likedByMe: false,
    likesCount: 9,
    comments: [],
  },
]

const CATEGORIES: ('Tümü' | PostCategory)[] = [
  'Tümü',
  'Staj Deneyimi',
  'Mülakat Notu',
  'Kariyer Geçişi',
  'Soru & Tartışma',
]

function loadPosts(): CommunityPost[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED_POSTS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : SEED_POSTS
  } catch {
    return SEED_POSTS
  }
}

type Props = {
  currentUserId: string
  currentUserName: string
  currentUserRole: string
  currentUserMeta: string
  blockedIds: string[]
  onOpenAuthor?: (authorId: string) => void
  onAnnounce: (msg: string, error?: boolean) => void
}

export function CommunityFeedPanel({
  currentUserId,
  currentUserName,
  currentUserRole,
  currentUserMeta,
  blockedIds,
  onOpenAuthor,
  onAnnounce,
}: Props) {
  const [posts, setPosts] = useState<CommunityPost[]>(loadPosts)
  const [activeCategory, setActiveCategory] = useState<'Tümü' | PostCategory>('Tümü')
  const [query, setQuery] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)

  const [composerOpen, setComposerOpen] = useState(false)
  const [category, setCategory] = useState<PostCategory>('Staj Deneyimi')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tagsInput, setTagsInput] = useState('')

  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts))
    } catch {
      /* storage unavailable */
    }
  }, [posts])

  const visiblePosts = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return posts.filter((post) => {
      if (blockedIds.includes(post.authorId)) return false
      if (onlyMine && post.authorId !== currentUserId) return false
      if (activeCategory !== 'Tümü' && post.category !== activeCategory) return false
      if (!q) return true
      const haystack = `${post.title} ${post.body} ${post.authorName} ${post.authorMeta} ${post.tags.join(' ')}`.toLocaleLowerCase('tr-TR')
      return haystack.includes(q)
    })
  }, [posts, blockedIds, onlyMine, activeCategory, query, currentUserId])

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanTitle = title.trim()
    const cleanBody = body.trim()
    if (cleanTitle.length < 4 || cleanBody.length < 12) {
      onAnnounce('Başlık en az 4, paylaşım metni en az 12 karakter olmalı.', true)
      return
    }
    const tags = [...new Set(tagsInput.split(',').map((t) => t.trim()).filter(Boolean))].slice(0, 5)
    const nextPost: CommunityPost = {
      id: `post-${Date.now()}`,
      authorId: currentUserId,
      authorName: currentUserName,
      authorRole: currentUserRole,
      authorMeta: currentUserMeta,
      category,
      title: cleanTitle,
      body: cleanBody,
      tags,
      createdAt: 'Az önce',
      likedByMe: false,
      likesCount: 0,
      comments: [],
    }
    setPosts((prev) => [nextPost, ...prev])
    setTitle('')
    setBody('')
    setTagsInput('')
    setComposerOpen(false)
    onAnnounce('Deneyim paylaşımın topluluk akışına eklendi.')
  }

  const toggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p
        const likedByMe = !p.likedByMe
        return {
          ...p,
          likedByMe,
          likesCount: Math.max(0, p.likesCount + (likedByMe ? 1 : -1)),
        }
      }),
    )
  }

  const handleAddComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault()
    const draft = (commentDrafts[postId] ?? '').trim()
    if (!draft) return
    const comment: CommunityComment = {
      id: `c-${Date.now()}`,
      authorName: currentUserName,
      authorRole: currentUserRole,
      body: draft,
      createdAt: 'Az önce',
    }
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, comment] } : p)),
    )
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }))
    onAnnounce('Yorumun eklendi.')
  }

  const handleDeletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId))
    onAnnounce('Gönderin silindi.')
  }

  return (
    <section className="space-y-5" aria-label="Topluluk ve Deneyim Paylaşımı">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Topluluk ve Deneyim Paylaşımı</h1>
          <p className="mt-1 text-sm font-medium text-muted">
            Staj notlarını, mülakat deneyimlerini ve kariyer sorularını mezunlarla birlikte tartış.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-extrabold text-white hover:bg-navy"
        >
          {composerOpen ? 'Formu Kapat' : 'Deneyim Paylaş'}
        </button>
      </div>

      {composerOpen && (
        <form onSubmit={handleCreatePost} className="grid gap-3 rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-extrabold">
              Kategori
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PostCategory)}
                className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy"
              >
                {CATEGORIES.filter((c): c is PostCategory => c !== 'Tümü').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-extrabold">
              Etiketler (virgülle ayır)
              <input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Örn. Staj, Mülakat, Bursa"
                maxLength={120}
                className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy"
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-sm font-extrabold">
            Başlık
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn. Teknik mülakatta vaka sorusunu nasıl yapılandırdım?"
              maxLength={140}
              className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-extrabold">
            Deneyim veya soru
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              maxLength={1800}
              placeholder="Öğrencilere veya mezunlara aktarabileceğin somut bir not yaz..."
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy"
            />
          </label>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="min-h-11 rounded-xl border border-line bg-white px-4 py-2 text-sm font-extrabold text-brand hover:bg-blue-50"
            >
              İptal
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-brand px-4 py-2 text-sm font-extrabold text-white hover:bg-navy"
            >
              Yayınla
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-[0_2px_8px_#142d4e06] md:grid-cols-[1fr_auto]">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Başlık, içerik, yazar veya etiket ara..."
          className="min-h-11 rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy"
        />
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-line px-3.5 text-sm font-extrabold text-navy">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(e) => setOnlyMine(e.target.checked)}
          />
          Yalnızca benim paylaşımlarım
        </label>
        <div className="flex flex-wrap gap-1.5 md:col-span-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`min-h-10 rounded-full px-3.5 text-xs font-extrabold transition-colors ${
                activeCategory === cat
                  ? 'bg-brand text-white'
                  : 'bg-[#eaf2fc] text-[#204f83] hover:bg-[#dce9f8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {visiblePosts.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-5 text-sm font-semibold text-muted">
          Bu filtrelerle eşleşen topluluk paylaşımı bulunamadı.
        </p>
      ) : (
        <div className="space-y-4">
          {visiblePosts.map((post) => {
            const isOwner = post.authorId === currentUserId
            const canInspectAuthor = Boolean(onOpenAuthor && (post.authorId === 'elif' || post.authorId === 'mert'))
            return (
              <article key={post.id} className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_8px_#142d4e06]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {canInspectAuthor ? (
                        <button
                          type="button"
                          onClick={() => onOpenAuthor?.(post.authorId)}
                          className="text-sm font-extrabold text-brand hover:underline"
                        >
                          {post.authorName}
                        </button>
                      ) : (
                        <span className="text-sm font-extrabold text-navy">{post.authorName}</span>
                      )}
                      <span className="rounded-full bg-[#eaf2fc] px-2.5 py-0.5 text-xs font-extrabold text-[#204f83]">
                        {post.authorRole}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                        {post.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-muted">
                      {post.authorMeta} · {post.createdAt}
                    </p>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="rounded-lg border border-line px-2.5 py-1 text-xs font-extrabold text-muted hover:bg-canvas hover:text-navy"
                    >
                      Sil
                    </button>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-extrabold tracking-tight text-navy">{post.title}</h2>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-navy/90">{post.body}</p>

                {post.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span key={tag} className="rounded-md bg-canvas px-2 py-0.5 text-xs font-bold text-muted">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-3">
                  <button
                    type="button"
                    aria-pressed={post.likedByMe}
                    onClick={() => toggleLike(post.id)}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold ${
                      post.likedByMe
                        ? 'border-brand bg-[#e8f1fc] text-brand'
                        : 'border-line bg-white text-muted hover:bg-canvas hover:text-navy'
                    }`}
                  >
                    {post.likedByMe ? 'Beğenildi' : 'Beğen'} · {post.likesCount}
                  </button>
                  <span className="text-xs font-bold text-muted">{post.comments.length} yorum</span>
                </div>

                <div className="mt-3 space-y-2.5 border-t border-line/70 pt-3">
                  {post.comments.map((c) => (
                    <div key={c.id} className="rounded-xl bg-canvas px-3.5 py-2.5">
                      <p className="text-xs font-extrabold text-navy">
                        {c.authorName}{' '}
                        <span className="font-semibold text-muted">· {c.authorRole} · {c.createdAt}</span>
                      </p>
                      <p className="mt-1 text-sm text-navy/90">{c.body}</p>
                    </div>
                  ))}

                  <form onSubmit={(e) => handleAddComment(post.id, e)} className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={commentDrafts[post.id] ?? ''}
                      onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="Deneyimine ekleme yap veya soru sor..."
                      maxLength={500}
                      className="min-h-10 flex-1 rounded-xl border border-line bg-white px-3 text-sm text-navy"
                    />
                    <button
                      type="submit"
                      disabled={!(commentDrafts[post.id] ?? '').trim()}
                      className="min-h-10 rounded-xl bg-brand px-3.5 text-xs font-extrabold text-white hover:bg-navy disabled:bg-slate-100 disabled:text-muted"
                    >
                      Yorumla
                    </button>
                  </form>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}