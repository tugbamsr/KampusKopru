import React from 'react'

export interface AlumniPost {
  id: string
  alumniId: string
  alumniName: string
  alumniTitle: string
  company: string
  date: string
  tag: string
  text: string
}

export const DEMO_POSTS: AlumniPost[] = [
  {
    id: 'p1',
    alumniId: 'elif',
    alumniName: 'Elif Kaya',
    alumniTitle: 'Ürün Yöneticisi',
    company: 'Trendyol',
    date: 'Bugün · 14:20',
    tag: 'Ürün Yönetimi',
    text: 'Yeni dönem ürün yönetimi staj mülakatlarında en çok kullanıcı akışı ve önceliklendirme sorularına odaklanıyoruz. Portfolyosunu inceletmek isteyenler Kahve Molası alabilir.'
  },
  {
    id: 'p2',
    alumniId: 'mert',
    alumniName: 'Mert Yılmaz',
    alumniTitle: 'Yazılım Mühendisi',
    company: 'Ford Otosan',
    date: 'Dün · 18:05',
    tag: 'Staj İpucu',
    text: 'GitHub profilinde sadece tutorial projeleri yerine gerçekten çözdüğünüz küçük bir kampüs problemini koymanız teknik mülakatta çok daha fazla dikkat çekiyor.'
  },
  {
    id: 'p3',
    alumniId: 'zeynep',
    alumniName: 'Zeynep Demir',
    alumniTitle: 'İnsan Kaynakları Uzmanı',
    company: 'Bosch',
    date: '2 gün önce',
    tag: 'Özgeçmiş',
    text: 'Tek sayfalık sade CV her zaman kazanır. Yaptığınız kulüp görevlerinde sadece "görev aldım" değil, ölçülebilir bir sonuç (ör. "7 kişilik ekiple haftalık 2 seri") yazın.'
  },
  {
    id: 'p4',
    alumniId: 'can',
    alumniName: 'Can Aydın',
    alumniTitle: 'Ar-Ge Mühendisi',
    company: 'TÜBİTAK MAM',
    date: '3 gün önce',
    tag: 'Ar-Ge',
    text: 'TÜBİTAK 2209-A hazırlayan arkadaşlar için problem tanımını netleştirmek ve literatür boşluğunu 1 paragrafta özetlemek değerlendirmede büyük avantaj sağlıyor.'
  }
]

export const FollowingPanel: React.FC<{
  followedIds: string[]
  onToggleFollow: (id: string, name: string) => void
  onOpenProfile: (id: string) => void
}> = ({ followedIds, onToggleFollow, onOpenProfile }) => {
  const posts = DEMO_POSTS.filter((p) => followedIds.includes(p.alumniId))

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold">Takip Edilenler</h2>
        <p className="text-sm text-muted">
          Takip ettiğin mezunların paylaştığı kariyer ipuçları, staj duyuruları ve deneyimler.
        </p>
      </div>

      {followedIds.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-6 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
          Henüz hiçbir mezunu takip etmiyorsun. <strong>Mezun Ağı</strong>’ndan bir mezun profilini açıp{' '}
          <strong>Takip Et</strong> butonuna bastığında paylaşımları burada görünecek.
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white p-6 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
          Takip ettiğin mezunların henüz yeni bir paylaşımı yok.
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-line bg-white p-5 shadow-sm dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenProfile(post.alumniId)}
                  className="text-left hover:underline"
                >
                  <strong className="block text-base font-extrabold">{post.alumniName}</strong>
                  <span className="text-xs font-semibold text-muted">
                    {post.alumniTitle} · {post.company} · {post.date}
                  </span>
                </button>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#e8f1fc] px-3 py-1 text-xs font-extrabold text-[#1c5796]">
                    {post.tag}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(post.alumniId, post.alumniName)}
                    className="rounded-xl border border-line px-3 py-1.5 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Takibi Bırak
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed">{post.text}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
