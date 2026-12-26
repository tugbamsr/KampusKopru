export interface CareerRoadmap {
  id: string
  roleTitle: string
  category: string
  summary: string
  targetIndustries: string[]
  skills: string[]
  trainings: { id: string; title: string; provider: string; duration: string }[]
  experiences: { id: string; title: string; detail: string }[]
}

export const careerRoadmaps: CareerRoadmap[] = [
  {
    id: 'software-engineer',
    roleTitle: 'Yazılım Mühendisi',
    category: 'Teknoloji',
    summary: 'Web, bulut veya üretim sistemleri geliştiren mühendislik rolü.',
    targetIndustries: ['Teknoloji', 'Otomotiv'],
    skills: ['Yazılım geliştirme', 'Python', 'Veri analizi', 'Git'],
    trainings: [
      { id: 'se-t1', title: 'Veri Yapıları ve Algoritmalar', provider: 'BTK / Üniversite Seçmeli', duration: '6 hafta' },
      { id: 'se-t2', title: 'REST API, SQL ve Konteynerizasyon', provider: 'Uygulamalı Atölye', duration: '4 hafta' },
      { id: 'se-t3', title: 'Birim Test ve Kod İnceleme Pratikleri', provider: 'Açık Kaynak Rehberi', duration: '2 hafta' },
    ],
    experiences: [
      { id: 'se-e1', title: 'Uçtan Uca Proje Yayınla', detail: 'Gerçek veri kullanan ve GitHub geçmişi okunabilir en az 2 proje.' },
      { id: 'se-e2', title: 'Yazılım Stajı veya Kulüp Ürünü', detail: 'Ekip içi PR akışında görev aldığın en az 1 dönemlik çalışma.' },
      { id: 'se-e3', title: 'Mentor ile Teknik Mülakat Simülasyonu', detail: 'Kahve Molası üzerinden sistem tasarımı ve kod geri bildirimi al.' },
    ],
  },
  {
    id: 'product-manager',
    roleTitle: 'Ürün Yöneticisi',
    category: 'Ürün & Strateji',
    summary: 'Kullanıcı ihtiyaçlarını, metrikleri ve ekip önceliklerini tek yol haritasında birleştiren rol.',
    targetIndustries: ['Teknoloji', 'E-Ticaret'],
    skills: ['Ürün stratejisi', 'Kullanıcı araştırması', 'Veri analizi'],
    trainings: [
      { id: 'pm-t1', title: 'Ürün Keşfi ve Kullanıcı Görüşmeleri', provider: 'Ürün Topluluğu', duration: '3 hafta' },
      { id: 'pm-t2', title: 'Metrik Okuryazarlığı ve A/B Testleri', provider: 'Analitik Kampı', duration: '4 hafta' },
    ],
    experiences: [
      { id: 'pm-e1', title: 'PRD ve Vaka Analizi Hazırla', detail: 'Mevcut bir uygulamadaki darboğazı veriyle tanımlayıp çözüm öner.' },
      { id: 'pm-e2', title: 'Çapraz Fonksiyonel Takım Koordinasyonu', detail: 'Kulüp veya hackathon ekibinde kapsam, teslim tarihi ve öncelik yönet.' },
    ],
  },
  {
    id: 'data-analyst',
    roleTitle: 'Veri Analisti / İş Zekâsı',
    category: 'Veri & Analitik',
    summary: 'Ham veriyi karar destek panolarına ve ölçülebilir iş önerilerine dönüştüren rol.',
    targetIndustries: ['Teknoloji', 'Otomotiv', 'Üretim'],
    skills: ['Veri analizi', 'Python', 'Yetenek kazanımı'],
    trainings: [
      { id: 'da-t1', title: 'SQL Sorgulama ve Veri Temizleme', provider: 'Veri Akademisi', duration: '4 hafta' },
      { id: 'da-t2', title: 'İstatistiksel Özetleme ve Görselleştirme', provider: 'Uygulamalı Kurs', duration: '5 hafta' },
    ],
    experiences: [
      { id: 'da-e1', title: 'Kamuya Açık Veri Seti Raporu', detail: 'Eksik veri, aykırı değer ve iş etkisi içeren uçtan uca notebook.' },
      { id: 'da-e2', title: 'Operasyonel Metrik Takibi', detail: 'Staj veya kulüp süreçlerinde dönüşüm/gecikme raporu üret.' },
    ],
  },
  {
    id: 'hr-specialist',
    roleTitle: 'İnsan Kaynakları Uzmanı',
    category: 'İnsan & Kültür',
    summary: 'Yetenek kazanımı, mülakat deneyimi ve gelişim programlarını yöneten rol.',
    targetIndustries: ['İnsan Kaynakları', 'Üretim'],
    skills: ['Yetenek kazanımı', 'Mülakat'],
    trainings: [
      { id: 'hr-t1', title: 'Yetkinlik Bazlı Mülakat Tasarımı', provider: 'İK Atölyesi', duration: '3 hafta' },
      { id: 'hr-t2', title: 'İşe Alım Metrikleri ve Aday Deneyimi', provider: 'Kariyer Merkezi', duration: '2 hafta' },
    ],
    experiences: [
      { id: 'hr-e1', title: 'Kulüp / Etkinlik Ekip Seçimi', detail: 'Rol tanımı, değerlendirme kriteri ve geri bildirim süreci kur.' },
      { id: 'hr-e2', title: 'İK Mezunlarıyla Portfolyo İncelemesi', detail: 'Gerçek ilanlara göre CV ve mülakat notu karşılaştırması yap.' },
    ],
  },
  {
    id: 'rd-process-engineer',
    roleTitle: 'Ar-Ge / Süreç Mühendisi',
    category: 'Mühendislik & Üretim',
    summary: 'Prototipleme, kalite kontrol ve saha verimliliği odaklı mühendislik rolü.',
    targetIndustries: ['Otomotiv', 'Üretim', 'Teknoloji'],
    skills: ['Prototipleme', 'Proje yönetimi', 'Kalite kontrol', 'Yalın üretim'],
    trainings: [
      { id: 'rd-t1', title: 'Kök Neden Analizi ve Süreç Haritalama', provider: 'Mühendislik Semineri', duration: '4 hafta' },
      { id: 'rd-t2', title: 'Deney Tasarımı ve Teknik Raporlama', provider: 'Laboratuvar Rehberi', duration: '3 hafta' },
    ],
    experiences: [
      { id: 'rd-e1', title: 'Laboratuvar / Bitirme Prototipi', detail: 'Test kriterleri ve sapma kayıtlarıyla doğrulanmış çıktı.' },
      { id: 'rd-e2', title: 'Saha veya Fabrika Gözlemi', detail: 'Şirket gezisi ve mentor görüşmesini darboğaz notuna dönüştür.' },
    ],
  },
]