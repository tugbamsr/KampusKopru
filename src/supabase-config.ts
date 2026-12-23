export const EXPECTED_TEST_PROJECT_REF = 'uwtlodbofcppglzraurp'
export const EXPECTED_TEST_SUPABASE_ORIGIN = `https://${EXPECTED_TEST_PROJECT_REF}.supabase.co`

export type SupabaseConfigStatus =
  | {
      configured: true
      url: string
      anonKey: string
      projectRef: typeof EXPECTED_TEST_PROJECT_REF
    }
  | {
      configured: false
      error: string
      missingVars: Array<'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'>
    }

const placeholderPatterns = [
  /^BURAYA_/i,
  /^YOUR_/i,
  /^REPLACE_/i,
  /^CHANGE_ME/i,
  /^<.*>$/,
]

function isPlaceholder(value: string) {
  return placeholderPatterns.some((pattern) => pattern.test(value))
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const decoded = atob(padded)
    const parsed: unknown = JSON.parse(decoded)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const rawUrl = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim()
  const rawKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

  const missingVars: Array<'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'> = []
  if (!rawUrl || isPlaceholder(rawUrl)) missingVars.push('VITE_SUPABASE_URL')
  if (!rawKey || isPlaceholder(rawKey)) missingVars.push('VITE_SUPABASE_ANON_KEY')

  if (missingVars.length > 0) {
    return {
      configured: false,
      missingVars,
      error: `Supabase test bağlantısı yapılandırılmadı (${missingVars.join(', ')} eksik). .env.example dosyasını .env.local olarak kopyalayıp test projesi (${EXPECTED_TEST_PROJECT_REF}) bilgilerini girin. Üretim projesine otomatik bağlantı yapılmaz.`,
    }
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(rawUrl)
  } catch {
    return {
      configured: false,
      missingVars: [],
      error: 'VITE_SUPABASE_URL geçerli bir adres değil. Beklenen değer: https://uwtlodbofcppglzraurp.supabase.co',
    }
  }

  if (
    parsedUrl.protocol !== 'https:' ||
    parsedUrl.origin !== EXPECTED_TEST_SUPABASE_ORIGIN ||
    (parsedUrl.pathname !== '/' && parsedUrl.pathname !== '') ||
    parsedUrl.search !== '' ||
    parsedUrl.hash !== ''
  ) {
    return {
      configured: false,
      missingVars: [],
      error: `Güvenlik nedeniyle yalnızca test Supabase projesine (${EXPECTED_TEST_PROJECT_REF}) izin verilir. VITE_SUPABASE_URL değerini ${EXPECTED_TEST_SUPABASE_ORIGIN} olarak ayarlayın.`,
    }
  }

  if (rawKey.startsWith('sb_secret_')) {
    return {
      configured: false,
      missingVars: [],
      error: 'İstemci tarafında gizli (secret) Supabase anahtarı kullanılamaz. Yalnızca genel anon veya publishable anahtar girin.',
    }
  }

  if (rawKey.includes('.')) {
    const payload = decodeJwtPayload(rawKey)
    if (!payload) {
      return {
        configured: false,
        missingVars: [],
        error: 'VITE_SUPABASE_ANON_KEY geçerli bir JWT anahtarı değil. Test projesinin genel anon veya publishable anahtarını kontrol edin.',
      }
    }
    if (payload.role === 'service_role') {
      return {
        configured: false,
        missingVars: [],
        error: 'İstemci tarafında service_role anahtarı kullanılamaz. Yalnızca genel anon veya publishable anahtar girin.',
      }
    }
    if (typeof payload.ref === 'string' && payload.ref !== EXPECTED_TEST_PROJECT_REF) {
      return {
        configured: false,
        missingVars: [],
        error: `Girilen anahtar farklı bir Supabase projesine ait. Yalnızca test projesi (${EXPECTED_TEST_PROJECT_REF}) için genel anon/publishable anahtar kullanılabilir.`,
      }
    }
  } else if (!rawKey.startsWith('sb_publishable_')) {
    return {
      configured: false,
      missingVars: [],
      error: 'VITE_SUPABASE_ANON_KEY tanınmayan bir biçimde. Test projesinin anon JWT anahtarını veya sb_publishable_ anahtarını kullanın.',
    }
  }

  return {
    configured: true,
    url: parsedUrl.origin,
    anonKey: rawKey,
    projectRef: EXPECTED_TEST_PROJECT_REF,
  }
}

export function requireSupabaseConfig() {
  const status = getSupabaseConfigStatus()
  if (!status.configured) {
    throw new Error(status.error)
  }
  return status
}
