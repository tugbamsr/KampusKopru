export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected'

export type VerificationRequest = {
  id: string
  alumniId: string
  alumniName: string
  email: string
  department: string
  gradYear?: number
  company?: string
  evidenceNote: string
  status: Exclude<VerificationStatus, 'unverified'>
  submittedAt: string
  reviewedAt?: string
  reviewerNote?: string
}

const STORAGE_KEY = 'kampuskopru-alumni-verifications-v1'

export function loadVerificationRequests(): VerificationRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveVerificationRequests(list: VerificationRequest[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // storage unavailable
  }
}

export function getAlumniVerificationStatus(
  requests: VerificationRequest[],
  alumniId: string,
): VerificationStatus {
  const latest = requests.find((r) => r.alumniId === alumniId)
  return latest?.status ?? 'unverified'
}