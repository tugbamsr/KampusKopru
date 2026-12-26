export type StoryCategory =
  | 'Kariyer Geçişi'
  | 'İlk İş / Staj'
  | 'Girişimcilik'
  | 'Yüksek Lisans / Akademi'

export type SuccessStory = {
  id: string
  authorId: string
  authorName: string
  authorRole: string
  authorCompany: string
  authorCity: string
  department: string
  gradYear: number
  category: StoryCategory
  title: string
  excerpt: string
  body: string
  takeaway: string
  highlights: string[]
  createdAt: string
  readMinutes: number
  likedBy: string[]
}

const STORAGE_KEY = 'kampuskopru-success-stories-v1'

export const DEFAULT_SUCCESS_STORIES: SuccessStory[] = [
  {
    id: 'story-1',
    authorId: 'elif',
    authorName: 'Elif Kaya',
    authorRole: 'Ürün Yöneticisi',
    authorCompany: 'Trendyol',
    authorCity: 'İstanbul',
    department: 'Endüstri Mühendisliği',
    gradYear: 2018,
    category: 'Kariyer Geçişi',
    title: 'Üretim Planlamadan Ürün Yönetimine: İlk 18 Ayın Notları',
    excerpt:
      'Süreç analizi alışkanlıklarını dijital ürün metriklerine nasıl çevirdim ve ilk PM mülakatında neleri öne çıkardım?',
    body:
      'Üniversitede simülasyon ve optimizasyon dersleri bana darboğazları görmeyi öğretti. Mezuniyet sonrası ilk yılımda saha operasyonlarında çalıştım; ancak kullanıcıyla doğrudan temas eden kararlar almak istediğimi fark ettim.\n\nGeçiş sürecinde yaptığım en kritik hamle, eski projelerimi "kod veya şema" olarak değil, "hangi metriği kaç puan iyileştirdiği" üzerinden yeniden yazmak oldu. Küçük bir kulüp portalında yaptığım anket analizi bile görüşmelerde somut kanıt sağladı.',
    takeaway: 'Kısa 15 dakikalık mezun görüşmelerinde tek bir net soru sor; genel tavsiye isteme.',
    highlights: ['Kullanıcı araştırması', 'Metrik odaklı CV', 'Sektör geçişi'],
    createdAt: '2026-11-18',
    readMinutes: 4,
    likedBy: ['demo-ogrenci'],
  },
  {
    id: 'story-2',
    authorId: 'mert',
    authorName: 'Mert Yılmaz',
    authorRole: 'Yazılım Mühendisi',
    authorCompany: 'Ford Otosan',
    authorCity: 'Kocaeli',
    department: 'Bilgisayar Mühendisliği',
    gradYear: 2019,
    category: 'İlk İş / Staj',
    title: 'Kampüs Labından Fabrika Hattına: Stajı Tam Zamanlı Role Çevirmek',
    excerpt:
      'Kısıtlı donanımla yapılan test ortamları ve düzenli raporlama alışkanlığı tam zamanlı teklifte nasıl fark yarattı?',
    body:
      'Stajımın ilk üç haftasında büyük bir sistem kurmak yerine mevcut log akışındaki kör noktaları listeledim. Her Cuma ekibe iki sayfalık kısa bir durum notu bırakmak, mentorlarımın beni gerçek görevlere dahil etmesini hızlandırdı.\n\nTeknik mülakatlarda ezber kalıplar yerine "bir servis yavaşladığında önce hangi metriğe bakarım" sorusunu adım adım anlatmak belirleyici oldu.',
    takeaway: 'Stajda görünürlük, gürültüyle değil düzenli ve ölçülebilir kapanış notlarıyla gelir.',
    highlights: ['Log analizi', 'Staj dönüşümü', 'Teknik iletişim'],
    createdAt: '2026-12-02',
    readMinutes: 3,
    likedBy: [],
  },
  {
    id: 'story-3',
    authorId: 'can',
    authorName: 'Can Aydın',
    authorRole: 'Ar-Ge Mühendisi',
    authorCompany: 'TÜBİTAK MAM',
    authorCity: 'Gebze',
    department: 'Makine Mühendisliği',
    gradYear: 2017,
    category: 'Yüksek Lisans / Akademi',
    title: 'Bitirme Projesinden Ortak Yayına: Hata Kayıtlarını Saklamak',
    excerpt:
      'Başarısız prototip denemelerini silmek yerine bir deney günlüğünde toplamak tez ve Ar-Ge sürecini nasıl kısalttı?',
    body:
      'Lisans döneminde ilk iki prototipimiz beklediğimiz sonucu vermedi. O dönem tuttuğumuz sıcaklık ve tolerans notları, yüksek lisans jüri sunumunda en güçlü savunmamız oldu.\n\nAkademi ile sanayi arasında köprü kurarken problemin ticari veya operasyonel karşılığını ilk cümlede netleştirmek gerekiyor.',
    takeaway: 'Başarısız denemeleri silme; hangi koşulda neden çalışmadığı en değerli veridir.',
    highlights: ['Prototipleme', 'Ar-Ge', 'Deney günlüğü'],
    createdAt: '2026-12-14',
    readMinutes: 5,
    likedBy: [],
  },
]

export function loadSuccessStories(): SuccessStory[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SUCCESS_STORIES
    const parsed = JSON.parse(raw) as SuccessStory[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SUCCESS_STORIES
  } catch {
    return DEFAULT_SUCCESS_STORIES
  }
}

export function saveSuccessStories(stories: SuccessStory[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stories))
  } catch {
    // storage unavailable
  }
}