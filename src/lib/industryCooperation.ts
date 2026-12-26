export type CooperationKind = 'Vaka Çalışması' | 'Proje Desteği' | 'Staj Programı'
export type CooperationStatus = 'Açık' | 'Başvurular Kapandı'

export interface CooperationPosting {
  id: string
  companyName: string
  companyCity: string
  contactEmail: string
  kind: CooperationKind
  title: string
  summary: string
  deliverables: string
  supportBudget?: string
  deadline: string
  status: CooperationStatus
  createdAt: string
  createdById: string
  createdByName: string
  applicantIds: string[]
}

export interface CooperationApplication {
  id: string
  postingId: string
  applicantId: string
  applicantName: string
  applicantDepartment: string
  pitch: string
  createdAt: string
  status: 'Gönderildi' | 'İnceleniyor'
}

const POSTINGS_KEY = 'kk_industry_postings_v1'
const APPS_KEY = 'kk_industry_applications_v1'

export const seedCooperationPostings: CooperationPosting[] = [
  {
    id: 'coop-1',
    companyName: 'Ford Otosan',
    companyCity: 'Kocaeli',
    contactEmail: 'universite-isbirligi@fordotosan.com.tr',
    kind: 'Staj Programı',
    title: 'Bağlantılı Üretim & Telemetri Yazılım Stajı',
    summary: 'Hat verilerinden anomali tespiti yapan prototip panellerin geliştirilmesi.',
    deliverables: 'GitHub deposu, kısa teknik sunum ve test raporu',
    deadline: '2027-02-15',
    status: 'Açık',
    createdAt: '2026-12-20',
    createdById: 'demo-mezun',
    createdByName: 'Mert Yılmaz',
    applicantIds: [],
  },
  {
    id: 'coop-2',
    companyName: 'Trendyol',
    companyCity: 'İstanbul',
    contactEmail: 'akademi@trendyol.com',
    kind: 'Vaka Çalışması',
    title: 'Bölgesel Teslimat Rotası Optimizasyon Vaka Yarışması',
    summary: 'Marmara hattında iade ve teslimat yoğunluğunu dengeleyen karar modeli.',
    deliverables: 'Çözüm dokümanı + 5 dakikalık jüri sunumu',
    supportBudget: 'Dereceye giren takımlara mentorluk ve donanım desteği',
    deadline: '2027-03-01',
    status: 'Açık',
    createdAt: '2026-12-22',
    createdById: 'demo-mezun',
    createdByName: 'Elif Kaya',
    applicantIds: [],
  },
  {
    id: 'coop-3',
    companyName: 'TÜBİTAK MAM',
    companyCity: 'Gebze',
    contactEmail: 'isbirligi@tubitak.gov.tr',
    kind: 'Proje Desteği',
    title: 'Bitirme Projesi Veri & Lab Desteği (YBS / Mühendislik)',
    summary: 'Açık kaynak sensör ve ağ izleme projeleri için test ortamı ve danışmanlık.',
    deliverables: 'Ara rapor, deneysel ölçüm seti ve final posteri',
    supportBudget: 'Lab erişimi + teknik danışmanlık',
    deadline: '2027-02-28',
    status: 'Açık',
    createdAt: '2026-12-24',
    createdById: 'demo-mezun',
    createdByName: 'Can Aydın',
    applicantIds: [],
  },
]

export function loadCooperationPostings(): CooperationPosting[] {
  try {
    const raw = localStorage.getItem(POSTINGS_KEY)
    if (!raw) return seedCooperationPostings
    const parsed = JSON.parse(raw) as CooperationPosting[]
    return Array.isArray(parsed) && parsed.length ? parsed : seedCooperationPostings
  } catch {
    return seedCooperationPostings
  }
}

export function saveCooperationPostings(items: CooperationPosting[]): void {
  try {
    localStorage.setItem(POSTINGS_KEY, JSON.stringify(items))
  } catch {
    // storage unavailable
  }
}

export function loadCooperationApplications(): CooperationApplication[] {
  try {
    const raw = localStorage.getItem(APPS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CooperationApplication[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCooperationApplications(items: CooperationApplication[]): void {
  try {
    localStorage.setItem(APPS_KEY, JSON.stringify(items))
  } catch {
    // storage unavailable
  }
}