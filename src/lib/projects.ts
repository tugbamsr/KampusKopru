export type ProjectRoleType =
  | 'Yazılımcı'
  | 'Tasarımcı'
  | 'İş Analisti'
  | 'Veri / Yapay Zeka'
  | 'Ürün Yöneticisi'

export type ProjectCategory =
  | 'Yazılım'
  | 'Tasarım'
  | 'Veri & AI'
  | 'İş Analizi'
  | 'Donanım'

export type ProjectStatus = 'Açık' | 'Ekip Tamamlandı'

export interface ProjectRoleSlot {
  id: string
  role: ProjectRoleType
  needed: number
  filled: number
}

export interface ProjectApplication {
  id: string
  applicantId: string
  applicantName: string
  applicantDepartment: string
  roleSlotId: string
  role: ProjectRoleType
  note: string
  status: 'Beklemede' | 'Kabul Edildi' | 'Reddedildi'
  createdAt: string
}

export interface ProjectPosting {
  id: string
  ownerId: string
  ownerName: string
  ownerDepartment: string
  title: string
  category: ProjectCategory
  summary: string
  techStack: string[]
  duration: string
  status: ProjectStatus
  createdAt: string
  roles: ProjectRoleSlot[]
  applications: ProjectApplication[]
}

const STORAGE_KEY = 'kampuskopru-projects-v1'

export const PROJECT_ROLES: ProjectRoleType[] = [
  'Yazılımcı',
  'Tasarımcı',
  'İş Analisti',
  'Veri / Yapay Zeka',
  'Ürün Yöneticisi',
]

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Yazılım',
  'Tasarım',
  'Veri & AI',
  'İş Analizi',
  'Donanım',
]

export const DEFAULT_PROJECTS: ProjectPosting[] = [
  {
    id: 'prj-1',
    ownerId: 'demo-ogrenci',
    ownerName: 'Ayşe Yıldız',
    ownerDepartment: 'Bilgisayar Mühendisliği',
    title: 'Kampüs Yemekhane & Doluluk Tahmin Paneli',
    category: 'Yazılım',
    summary:
      'Öğrenci yoğunluğunu anlık ve saatlik tahminleyen web uygulaması. Bitirme/kulüp projesi olarak açık kaynak geliştirilecek.',
    techStack: ['React', 'TypeScript', 'PostgreSQL', 'FastAPI'],
    duration: '8 Hafta',
    status: 'Açık',
    createdAt: '2026-12-20',
    roles: [
      { id: 'r-1', role: 'Tasarımcı', needed: 1, filled: 0 },
      { id: 'r-2', role: 'İş Analisti', needed: 1, filled: 0 },
      { id: 'r-3', role: 'Yazılımcı', needed: 2, filled: 1 },
    ],
    applications: [],
  },
  {
    id: 'prj-2',
    ownerId: 'sample-student-2',
    ownerName: 'Emre Kaya',
    ownerDepartment: 'Yönetim Bilişim Sistemleri',
    title: 'Mezun Mentorluk Eşleştirme Mobil Prototipi',
    category: 'Tasarım',
    summary:
      'Beceri ve hedef odaklı mentor öneri akışı için erişilebilir arayüz sistemi, kullanıcı testi ve gereksinim dokümantasyonu hazırlanıyor.',
    techStack: ['Figma', 'WCAG AA', 'PRD'],
    duration: '6 Hafta',
    status: 'Açık',
    createdAt: '2026-12-22',
    roles: [
      { id: 'r-4', role: 'Tasarımcı', needed: 1, filled: 0 },
      { id: 'r-5', role: 'İş Analisti', needed: 1, filled: 1 },
    ],
    applications: [],
  },
]

export function loadProjects(): ProjectPosting[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PROJECTS
    const parsed = JSON.parse(raw) as ProjectPosting[]
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_PROJECTS
  } catch {
    return DEFAULT_PROJECTS
  }
}

export function saveProjects(projects: ProjectPosting[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  } catch {
    // storage unavailable
  }
}