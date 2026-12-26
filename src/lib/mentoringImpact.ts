export type ImpactGoalCategory =
  | 'Kariyer Yönü'
  | 'CV & Portfolyo'
  | 'Mülakat Hazırlığı'
  | 'Teknik / Sektör Becerisi'
  | 'Ağ & Staj Hedefi'

export type GoalConfidenceLevel = 1 | 2 | 3 | 4 | 5

export interface MentoringImpactRecord {
  id: string
  studentId: string
  studentName: string
  mentorName: string
  sessionKey?: string
  category: ImpactGoalCategory
  preGoal: string
  preConfidence: GoalConfidenceLevel
  postGoal?: string
  postConfidence?: GoalConfidenceLevel
  clarityGain?: number // -4 .. +4
  actionCompleted: boolean
  takeawayNote?: string
  createdAt: string
  updatedAt: string
}

export interface ImpactSummary {
  totalRecords: number
  completedCount: number
  avgPreConfidence: number
  avgPostConfidence: number
  avgDelta: number
  actionCompletionRate: number
  impactScore: number // 0 - 100
}

const STORAGE_KEY = 'kampuskopru-mentoring-impact-v1'

const SEED_RECORDS: MentoringImpactRecord[] = [
  {
    id: 'imp-seed-1',
    studentId: 'demo-ogrenci',
    studentName: 'Ayşe Yıldız',
    mentorName: 'Elif Kaya',
    category: 'Kariyer Yönü',
    preGoal: 'Ürün yönetimi stajı için hangi projeleri öne çıkaracağımı netleştirmek.',
    preConfidence: 2,
    postGoal: 'Vaka analizi ve kullanıcı araştırması metriklerini tek sayfalık vaka notuna toplamak.',
    postConfidence: 4,
    clarityGain: 2,
    actionCompleted: true,
    takeawayNote: 'Görüşmede ilk 2 haftalık okuma ve portfolyo listesi çıktı.',
    createdAt: '2026-12-10',
    updatedAt: '2026-12-18',
  },
  {
    id: 'imp-seed-2',
    studentId: 'demo-ogrenci',
    studentName: 'Ayşe Yıldız',
    mentorName: 'Mert Yılmaz',
    category: 'Mülakat Hazırlığı',
    preGoal: 'Teknik mülakatlarda sistem tasarım sorularına yapılandırılmış yanıt vermek.',
    preConfidence: 2,
    postGoal: 'STAR yöntemiyle 3 proje sunumu hazırlayıp 2 deneme mülakatı tamamlamak.',
    postConfidence: 5,
    clarityGain: 3,
    actionCompleted: true,
    takeawayNote: 'Önce darboğaz ve metrik tanımlama alışkanlığı özgüveni artırdı.',
    createdAt: '2026-12-14',
    updatedAt: '2026-12-22',
  },
]

export function loadMentoringImpact(): MentoringImpactRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED_RECORDS
    const parsed = JSON.parse(raw) as MentoringImpactRecord[]
    return Array.isArray(parsed) && parsed.length ? parsed : SEED_RECORDS
  } catch {
    return SEED_RECORDS
  }
}

export function saveMentoringImpact(records: MentoringImpactRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  } catch {
    // storage unavailable
  }
}

export function computeImpactSummary(records: MentoringImpactRecord[]): ImpactSummary {
  if (!records.length) {
    return {
      totalRecords: 0,
      completedCount: 0,
      avgPreConfidence: 0,
      avgPostConfidence: 0,
      avgDelta: 0,
      actionCompletionRate: 0,
      impactScore: 0,
    }
  }

  const withPost = records.filter((r) => typeof r.postConfidence === 'number')
  const avgPre = records.reduce((s, r) => s + r.preConfidence, 0) / records.length
  const avgPost = withPost.length
    ? withPost.reduce((s, r) => s + (r.postConfidence ?? r.preConfidence), 0) / withPost.length
    : avgPre
  const avgDelta = Number((avgPost - avgPre).toFixed(2))
  const completedCount = records.filter((r) => r.actionCompleted).length
  const actionCompletionRate = Math.round((completedCount / records.length) * 100)

  // 0-100 bileşik etki skoru: %50 net katkı, %30 aksiyon tamamlama, %20 kapanış oranı
  const deltaComponent = Math.max(0, Math.min(1, (avgDelta + 1) / 4)) * 50
  const actionComponent = (actionCompletionRate / 100) * 30
  const closureComponent = (withPost.length / records.length) * 20
  const impactScore = Math.round(deltaComponent + actionComponent + closureComponent)

  return {
    totalRecords: records.length,
    completedCount,
    avgPreConfidence: Number(avgPre.toFixed(1)),
    avgPostConfidence: Number(avgPost.toFixed(1)),
    avgDelta,
    actionCompletionRate,
    impactScore,
  }
}

export function exportImpactCsv(records: MentoringImpactRecord[]): string {
  const headers = [
    'Ogrenci',
    'Mentor',
    'Kategori',
    'Oncesi_Hedef',
    'Oncesi_Guven',
    'Sonrasi_Hedef',
    'Sonrasi_Guven',
    'Fark',
    'Aksiyon_Tamamlandi',
    'Tarih',
  ]
  const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const rows = records.map((r) => [
    r.studentName,
    r.mentorName,
    r.category,
    r.preGoal,
    r.preConfidence,
    r.postGoal ?? '',
    r.postConfidence ?? '',
    typeof r.postConfidence === 'number' ? r.postConfidence - r.preConfidence : '',
    r.actionCompleted ? 'Evet' : 'Hayir',
    r.updatedAt,
  ])
  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n')
}