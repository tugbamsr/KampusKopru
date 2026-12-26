export interface MatchStudentProfile {
  department?: string
  skills?: string
  interests?: string
  bio?: string
  cv?: string
}

export interface MatchAlumniCandidate {
  id: string
  name: string
  title: string
  company: string
  city: string
  industry: string
  department: string
  skills: string[]
  interests?: string
  bio?: string
  photo?: number
  mentor: boolean
}

export interface MatchResult<T extends MatchAlumniCandidate = MatchAlumniCandidate> {
  alumni: T
  score: number
  reasons: string[]
}

const trNorm = (text: string) =>
  text
    .toLocaleLowerCase('tr-TR')
    .replace(/[^\p{L}\p{N}\s,]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const tokenize = (raw?: string): string[] => {
  if (!raw) return []
  return [
    ...new Set(
      raw
        .split(/[,;/\n]+/)
        .map((item) => trNorm(item))
        .filter((item) => item.length >= 2),
    ),
  ]
}

export function scoreAlumniMatch<T extends MatchAlumniCandidate>(
  student: MatchStudentProfile,
  alumni: T,
): MatchResult<T> {
  let score = 0
  const reasons: string[] = []

  const studentDept = trNorm(student.department ?? '')
  const alumniDept = trNorm(alumni.department ?? '')

  // 1. Bölüm uyumu (30 puan)
  if (studentDept && alumniDept) {
    if (studentDept === alumniDept) {
      score += 30
      reasons.push(`Aynı bölüm (${alumni.department})`)
    } else if (alumniDept.includes(studentDept) || studentDept.includes(alumniDept)) {
      score += 20
      reasons.push(`İlgili bölüm (${alumni.department})`)
    } else if (
      (studentDept.includes('mühendis') && alumniDept.includes('mühendis')) ||
      (studentDept.includes('bilişim') && alumniDept.includes('bilgisayar')) ||
      (studentDept.includes('bilgisayar') && alumniDept.includes('bilişim'))
    ) {
      score += 12
      reasons.push('Benzer teknik disiplin')
    }
  }

  const studentSkills = tokenize(student.skills)
  const alumniSkills = alumni.skills.map((s) => trNorm(s)).filter(Boolean)

  // 2. Yetenek örtüşmesi (30 puan)
  const matchedSkills: string[] = []
  for (const sSkill of studentSkills) {
    const found = alumniSkills.find((aSkill) => aSkill.includes(sSkill) || sSkill.includes(aSkill))
    if (found) matchedSkills.push(sSkill)
  }
  if (matchedSkills.length > 0) {
    score += Math.min(30, matchedSkills.length * 15)
    reasons.push(`Ortak yetenek: ${matchedSkills.slice(0, 2).join(', ')}`)
  }

  // 3. İlgi alanları ve sektör uyumu (25 puan)
  const studentInterests = tokenize(student.interests)
  const alumniText = trNorm(`${alumni.title} ${alumni.industry} ${alumni.interests ?? ''} ${alumni.bio ?? ''}`)
  const matchedInterests = studentInterests.filter((interest) => alumniText.includes(interest))
  if (matchedInterests.length > 0) {
    score += Math.min(25, matchedInterests.length * 12)
    reasons.push(`İlgi alanı: ${matchedInterests.slice(0, 2).join(', ')}`)
  }

  // 4. Kariyer hedefi / Hakkımda / CV anahtar kelime uyumu (10 puan)
  const goalText = trNorm(`${student.bio ?? ''} ${student.cv ?? ''}`)
  const alumniKeywords = [trNorm(alumni.title), trNorm(alumni.industry), ...alumniSkills].filter(
    (k) => k.length >= 4,
  )
  const goalHit = alumniKeywords.find((k) => goalText.includes(k))
  if (goalHit) {
    score += 10
    reasons.push('Kariyer hedefinle örtüşüyor')
  }

  // 5. Aktif mentor bonusu (5 puan)
  if (alumni.mentor) {
    score += 5
    if (reasons.length < 3) reasons.push('Aktif mentor')
  }

  // Eğer öğrencinin profili henüz boşsa bile mantıklı bir taban sıralama sun
  if (score <= 5 && alumni.mentor) {
    reasons.push('Profilini doldurdukça eşleşme netleşir')
  }

  return {
    alumni,
    score: Math.min(100, Math.round(score)),
    reasons: reasons.slice(0, 3),
  }
}

export function getSmartMatches<T extends MatchAlumniCandidate>(
  student: MatchStudentProfile,
  list: T[],
  limit = 3,
): MatchResult<T>[] {
  return list
    .map((candidate) => scoreAlumniMatch(student, candidate))
    .sort((a, b) => b.score - a.score || Number(b.alumni.mentor) - Number(a.alumni.mentor))
    .slice(0, limit)
}