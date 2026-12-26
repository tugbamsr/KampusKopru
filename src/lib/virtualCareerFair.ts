export type FairSector =
  | 'Teknoloji'
  | 'Otomotiv'
  | 'İnsan Kaynakları'
  | 'Üretim'
  | 'Finans & Danışmanlık'

export type FairRequestStatus = 'Beklemede' | 'Onaylandı' | 'Reddedildi'

export interface FairBooth {
  id: string
  companyName: string
  sector: FairSector
  city: string
  tagline: string
  about: string
  openRoles: string[]
  representativeName: string
  representativeTitle: string
  availableSlots: string[]
  meetingLink: string
  ownerId: string
  isActive: boolean
  createdAt: string
}

export interface FairMeetingRequest {
  id: string
  boothId: string
  companyName: string
  representativeName: string
  studentId: string
  studentName: string
  studentDepartment: string
  preferredSlot: string
  topic: string
  status: FairRequestStatus
  createdAt: string
}

const BOOTHS_STORAGE_KEY = 'kampuskopru-fair-booths-v1'
const REQUESTS_STORAGE_KEY = 'kampuskopru-fair-requests-v1'

export const SEED_FAIR_BOOTHS: FairBooth[] = [
  {
    id: 'booth-ford',
    companyName: 'Ford Otosan',
    sector: 'Otomotiv',
    city: 'Kocaeli',
    tagline: 'Bağlantılı araç ve üretim yazılımlarında genç mühendislerle tanışıyoruz.',
    about: 'Gölcük ve Sancaktepe ekiplerimizde yaz stajı ve aday mühendislik programları için birebir görüşmeler yapıyoruz.',
    openRoles: ['Yazılım Geliştirme Stajyeri', 'Veri Mühendisliği Adayı'],
    representativeName: 'Mert Yılmaz',
    representativeTitle: 'Yazılım Mühendisi · Kampüs Elçisi',
    availableSlots: ['10:30', '11:00', '14:00', '15:30'],
    meetingLink: 'https://meet.kampuskopru.edu.tr/ford-otosan',
    ownerId: 'mert',
    isActive: true,
    createdAt: '2026-12-18',
  },
  {
    id: 'booth-trendyol',
    companyName: 'Trendyol',
    sector: 'Teknoloji',
    city: 'İstanbul',
    tagline: 'Ürün yönetimi, veri analitiği ve kullanıcı araştırması stant görüşmeleri.',
    about: 'Yüksek trafikli ürün ekiplerimizin çalışma kültürünü, portfolyo beklentilerini ve staj süreçlerini anlatıyoruz.',
    openRoles: ['Ürün Yönetimi Stajyeri', 'İş Analitiği Stajyeri'],
    representativeName: 'Elif Kaya',
    representativeTitle: 'Ürün Yöneticisi',
    availableSlots: ['11:00', '13:30', '16:00'],
    meetingLink: 'https://meet.kampuskopru.edu.tr/trendyol',
    ownerId: 'elif',
    isActive: true,
    createdAt: '2026-12-19',
  },
  {
    id: 'booth-bosch',
    companyName: 'Bosch',
    sector: 'İnsan Kaynakları',
    city: 'Bursa',
    tagline: 'CV incelemesi ve yeni mezun yetenek programı danışmanlığı.',
    about: 'Marmara hattındaki öğrencilerle teknik/yönetsel mülakat ipuçlarını ve başvuru takvimini paylaşıyoruz.',
    openRoles: ['Genç Yetenek — Üretim', 'İK İş Ortağı Stajyeri'],
    representativeName: 'Zeynep Demir',
    representativeTitle: 'İnsan Kaynakları Uzmanı',
    availableSlots: ['10:00', '14:30', '16:30'],
    meetingLink: 'https://meet.kampuskopru.edu.tr/bosch',
    ownerId: 'zeynep',
    isActive: true,
    createdAt: '2026-12-20',
  },
]

export const SEED_FAIR_REQUESTS: FairMeetingRequest[] = [
  {
    id: 'freq-seed-1',
    boothId: 'booth-trendyol',
    companyName: 'Trendyol',
    representativeName: 'Elif Kaya',
    studentId: 'demo-ogrenci',
    studentName: 'Ayşe Yıldız',
    studentDepartment: 'Bilgisayar Mühendisliği',
    preferredSlot: '14:00',
    topic: 'Ürün analitiği projelerimi CV’de nasıl konumlandırmalıyım?',
    status: 'Onaylandı',
    createdAt: '2026-12-22',
  },
]

export function loadFairBooths(): FairBooth[] {
  try {
    const raw = localStorage.getItem(BOOTHS_STORAGE_KEY)
    if (!raw) return SEED_FAIR_BOOTHS
    const parsed = JSON.parse(raw) as FairBooth[]
    return Array.isArray(parsed) && parsed.length ? parsed : SEED_FAIR_BOOTHS
  } catch {
    return SEED_FAIR_BOOTHS
  }
}

export function saveFairBooths(booths: FairBooth[]): void {
  try {
    localStorage.setItem(BOOTHS_STORAGE_KEY, JSON.stringify(booths))
  } catch {
    // storage unavailable
  }
}

export function loadFairRequests(): FairMeetingRequest[] {
  try {
    const raw = localStorage.getItem(REQUESTS_STORAGE_KEY)
    if (!raw) return SEED_FAIR_REQUESTS
    const parsed = JSON.parse(raw) as FairMeetingRequest[]
    return Array.isArray(parsed) ? parsed : SEED_FAIR_REQUESTS
  } catch {
    return SEED_FAIR_REQUESTS
  }
}

export function saveFairRequests(requests: FairMeetingRequest[]): void {
  try {
    localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(requests))
  } catch {
    // storage unavailable
  }
}