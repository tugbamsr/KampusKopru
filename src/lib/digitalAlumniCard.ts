import type { VerificationStatus } from './alumniVerification'

export type DigitalCardStatus = 'active' | 'pending' | 'suspended'

export type DigitalAlumniCard = {
  cardId: string
  alumniId: string
  fullName: string
  email: string
  department: string
  gradYear?: number
  company?: string
  profession?: string
  city?: string
  verificationStatus: VerificationStatus
  cardStatus: DigitalCardStatus
  issuedAt: string
  validThrough: string
  signature: string
  qrPayload: string
}

export type CardVerificationResult = {
  valid: boolean
  reason: string
  card?: DigitalAlumniCard
  checkedAt: string
}

const STORAGE_KEY = 'kk_digital_alumni_cards_v1'
const LOG_KEY = 'kk_digital_card_checks_v1'

export type CardCheckLog = {
  id: string
  cardId: string
  holderName: string
  valid: boolean
  reason: string
  checkedBy: string
  checkedAt: string
}

function hashCode(input: string): string {
  let h = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0')
}

export function buildDigitalCard(input: {
  alumniId: string
  fullName: string
  email: string
  department: string
  gradYear?: number
  company?: string
  profession?: string
  city?: string
  verificationStatus: VerificationStatus
  issuedAt?: string
}): DigitalAlumniCard {
  const issuedAt = input.issuedAt ?? new Date().toISOString().slice(0, 10)
  const year = new Date().getFullYear() + 3
  const validThrough = `${year}-12-31`
  const cardId = `KK-${hashCode(`${input.alumniId}:${input.email}`).slice(0, 6)}`
  const signature = hashCode(`${cardId}|${input.alumniId}|${input.gradYear ?? ''}|${issuedAt}`)
  const cardStatus: DigitalCardStatus =
    input.verificationStatus === 'verified' ? 'active' : 'pending'

  const payloadObj = {
    v: 1,
    cardId,
    alumniId: input.alumniId,
    name: input.fullName,
    department: input.department,
    gradYear: input.gradYear ?? null,
    company: input.company ?? null,
    status: cardStatus,
    validThrough,
    sig: signature,
  }

  return {
    cardId,
    alumniId: input.alumniId,
    fullName: input.fullName,
    email: input.email,
    department: input.department,
    gradYear: input.gradYear,
    company: input.company,
    profession: input.profession,
    city: input.city,
    verificationStatus: input.verificationStatus,
    cardStatus,
    issuedAt,
    validThrough,
    signature,
    qrPayload: JSON.stringify(payloadObj),
  }
}

export function loadDigitalCards(): Record<string, DigitalAlumniCard> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, DigitalAlumniCard>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveDigitalCards(cards: Record<string, DigitalAlumniCard>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
  } catch {
    // storage unavailable
  }
}

export function verifyDigitalCard(
  rawInput: string,
  registry: Record<string, DigitalAlumniCard>,
): CardVerificationResult {
  const checkedAt = new Date().toLocaleString('tr-TR')
  const trimmed = rawInput.trim()
  if (!trimmed) {
    return { valid: false, reason: 'Doğrulamak için kart kodu veya QR verisi gir.', checkedAt }
  }

  let candidate: DigitalAlumniCard | undefined
  let parsedSig: string | undefined
  let parsedCardId: string | undefined

  if (trimmed.startsWith('{')) {
    try {
      const obj = JSON.parse(trimmed) as { cardId?: string; sig?: string }
      parsedCardId = obj.cardId
      parsedSig = obj.sig
    } catch {
      return { valid: false, reason: 'QR JSON içeriği okunamadı.', checkedAt }
    }
  } else {
    parsedCardId = trimmed.toUpperCase()
  }

  if (parsedCardId) {
    candidate = Object.values(registry).find((c) => c.cardId.toUpperCase() === parsedCardId?.toUpperCase())
  }

  if (!candidate) {
    return { valid: false, reason: 'Kayıtlı dijital mezun kartı bulunamadı.', checkedAt }
  }

  const expectedSig = hashCode(
    `${candidate.cardId}|${candidate.alumniId}|${candidate.gradYear ?? ''}|${candidate.issuedAt}`,
  )
  if (expectedSig !== candidate.signature || (parsedSig && parsedSig !== candidate.signature)) {
    return { valid: false, reason: 'Kart imzası geçersiz (kurcalanmış veya bozuk kayıt).', card: candidate, checkedAt }
  }

  if (candidate.verificationStatus !== 'verified' || candidate.cardStatus !== 'active') {
    return {
      valid: false,
      reason: candidate.cardStatus === 'suspended' ? 'Kart askıya alınmış.' : 'Mezuniyet doğrulaması henüz aktif değil.',
      card: candidate,
      checkedAt,
    }
  }

  if (candidate.validThrough < new Date().toISOString().slice(0, 10)) {
    return { valid: false, reason: 'Kartın geçerlilik süresi dolmuş.', card: candidate, checkedAt }
  }

  return {
    valid: true,
    reason: 'Doğrulandı: Aktif mezun üyeliği ve mezuniyet kaydı geçerli.',
    card: candidate,
    checkedAt,
  }
}

export function loadCardCheckLogs(): CardCheckLog[] {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CardCheckLog[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCardCheckLogs(logs: CardCheckLog[]): void {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, 50)))
  } catch {
    // storage unavailable
  }
}