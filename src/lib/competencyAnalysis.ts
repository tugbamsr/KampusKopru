export type CompetencyLevel = 'basic' | 'intermediate' | 'advanced'

export type RoleCompetencyProfile = {
  id: string
  roleTitle: string
  sector: string
  coreSkills: string[]
  recommendedTools: string[]
  suggestedCertifications: string[]
  mentorTopicHint: string
}

export type CompetencyGapResult = {
  profile: RoleCompetencyProfile
  matchScore: number // 0..100
  matchedSkills: string[]
  missingSkills: string[]
  recommendations: {
    skill: string
    priority: 'Yüksek' | 'Orta'
    action: string
    estimatedWeeks: number
  }[]
}

export const ROLE_COMPETENCY_PROFILES: RoleCompetencyProfile[] = [
  {
    id: 'product-manager',
    roleTitle: 'Ürün Yöneticisi (Product Manager)',
    sector: 'Teknoloji',
    coreSkills: [
      'Ürün stratejisi',
      'Kullanıcı araştırması',
      'Veri analizi',
      'Proje yönetimi',
      'Sunum',
    ],
    recommendedTools: ['SQL', 'Mixpanel / Amplitude', 'Figma'],
    suggestedCertifications: ['Product Analytics', 'Agile / Scrum Temelleri'],
    mentorTopicHint: 'Ürün stratejisi, vaka analizi ve staj mülakatı',
  },
  {
    id: 'software-engineer',
    roleTitle: 'Yazılım Mühendisi',
    sector: 'Teknoloji / Otomotiv',
    coreSkills: [
      'Yazılım geliştirme',
      'Python',
      'Veri analizi',
      'Proje yönetimi',
      'Sürdürülebilir teknoloji',
    ],
    recommendedTools: ['Git', 'Docker', 'REST API / SQL'],
    suggestedCertifications: ['Sistem Tasarımı Temelleri', 'Bulut Mimarisi'],
    mentorTopicHint: 'Kod inceleme, teknik mülakat ve ilk prodüksiyon projesi',
  },
  {
    id: 'hr-talent',
    roleTitle: 'İnsan Kaynakları & Yetenek Uzmanı',
    sector: 'İnsan Kaynakları',
    coreSkills: [
      'Yetenek kazanımı',
      'Mülakat',
      'Veri analizi',
      'Sunum',
      'Proje yönetimi',
    ],
    recommendedTools: ['ATS Sistemleri', 'Excel / Power BI', 'LinkedIn Recruiter'],
    suggestedCertifications: ['İşe Alım Analitiği', 'İşveren Markası'],
    mentorTopicHint: 'CV tarama kriterleri ve yetkinlik bazlı mülakat',
  },
  {
    id: 'production-planner',
    roleTitle: 'Üretim & Süreç Planlama Mühendisi',
    sector: 'Otomotiv / Üretim',
    coreSkills: [
      'Üretim planlama',
      'Yalın üretim',
      'Kalite kontrol',
      'Süreç tasarımı',
      'Veri analizi',
    ],
    recommendedTools: ['ERP', 'Excel / VBA', 'Value Stream Mapping'],
    suggestedCertifications: ['Six Sigma Yellow/Green Belt', 'Yalın Üretim'],
    mentorTopicHint: 'Saha optimizasyonu ve fabrika stajı hazırlığı',
  },
  {
    id: 'rd-engineer',
    roleTitle: 'Ar-Ge & Prototipleme Mühendisi',
    sector: 'Teknoloji / Ar-Ge',
    coreSkills: [
      'Prototipleme',
      'Proje yönetimi',
      'Veri analizi',
      'Yazılım geliştirme',
      'Sunum',
    ],
    recommendedTools: ['CAD / Simülasyon', 'Git', 'Teknik Raporlama'],
    suggestedCertifications: ['Deney Tasarımı (DOE)', 'Fikri Mülkiyet Temelleri'],
    mentorTopicHint: 'Araştırma-prototip dönüşümü ve TÜBİTAK/Ar-Ge ekipleri',
  },
]

const normalizeToken = (value: string) =>
  value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .replaceAll('ğ', 'g')
    .replaceAll('ü', 'u')
    .replaceAll('ş', 's')
    .replaceAll('ö', 'o')
    .replaceAll('ç', 'c')
    .trim()

function tokenizeSource(text: string): Set<string> {
  const tokens = new Set<string>()
  for (const part of text.split(/[,;/\n|]+/)) {
    const cleaned = normalizeToken(part)
    if (cleaned.length >= 2) tokens.add(cleaned)
  }
  const fullNorm = normalizeToken(text)
  for (const profile of ROLE_COMPETENCY_PROFILES) {
    for (const skill of profile.coreSkills) {
      if (fullNorm.includes(normalizeToken(skill))) {
        tokens.add(normalizeToken(skill))
      }
    }
  }
  return tokens
}

export function analyzeCompetencies(input: {
  targetRoleId: string
  skills?: string
  interests?: string
  bio?: string
  cv?: string
  department?: string
}): CompetencyGapResult {
  const profile =
    ROLE_COMPETENCY_PROFILES.find((p) => p.id === input.targetRoleId) ??
    ROLE_COMPETENCY_PROFILES[0]

  const corpus = [
    input.skills ?? '',
    input.interests ?? '',
    input.bio ?? '',
    input.cv ?? '',
    input.department ?? '',
  ].join(' · ')

  const tokens = tokenizeSource(corpus)

  const matchedSkills: string[] = []
  const missingSkills: string[] = []

  for (const skill of profile.coreSkills) {
    const normSkill = normalizeToken(skill)
    const isMatched =
      tokens.has(normSkill) ||
      Array.from(tokens).some((t) => t.includes(normSkill) || normSkill.includes(t))
    if (isMatched) matchedSkills.push(skill)
    else missingSkills.push(skill)
  }

  const baseScore = profile.coreSkills.length
    ? (matchedSkills.length / profile.coreSkills.length) * 80
    : 0

  const toolBonus = profile.recommendedTools.reduce((acc, tool) => {
    const normTool = normalizeToken(tool).split('/')[0].trim()
    return normalizeToken(corpus).includes(normTool) ? acc + 5 : acc
  }, 0)

  const matchScore = Math.min(100, Math.round(baseScore + Math.min(20, toolBonus)))

  const recommendations = missingSkills.map((skill, index) => ({
    skill,
    priority: index < 2 ? ('Yüksek' as const) : ('Orta' as const),
    estimatedWeeks: index < 2 ? 3 : 5,
    action:
      index === 0
        ? `${skill} alanında 1 mini vaka/proje tamamla ve CV'ne somut çıktı ekle.`
        : `${skill} için Kahve Molası'nda ilgili alandaki mezunla 15 dakikalık geri bildirim görüşmesi yap.`,
  }))

  return {
    profile,
    matchScore,
    matchedSkills,
    missingSkills,
    recommendations,
  }
}