import { createClient } from '@supabase/supabase-js'
<<<<<<< HEAD
import { getSupabaseConfigStatus, requireSupabaseConfig } from './supabase-config'
=======
import { projectId, publicAnonKey } from '../utils/supabase/info'
>>>>>>> c3320cac8dd2c03387a2bdb8c96a7fd92089b24a

type MemberRegistration = {
  email: string
  password: string
  name: string
  department: string
  graduationYear?: number
} & (
  | { role: 'student'; classYear?: 'Preparatory' | '1' | '2' | '3' | '4' | '5' | '6' | 'Graduate' }
  | { role: 'alumni'; company?: string; jobTitle?: string; city?: string }
)

let client: ReturnType<typeof createClient> | undefined

/** Opt-in only. The existing demo never imports or calls this module. */
export function getSupabaseClient() {
<<<<<<< HEAD
  const { url, anonKey } = requireSupabaseConfig()
  if (!client) {
    client = createClient(url, anonKey, {
=======
  if (!client) {
    client = createClient(`https://${projectId}.supabase.co`, publicAnonKey, {
>>>>>>> c3320cac8dd2c03387a2bdb8c96a7fd92089b24a
      auth: {
        storageKey: 'kampuskopru-supabase-auth-v1',
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return client
}

<<<<<<< HEAD
export { getSupabaseConfigStatus }

=======
>>>>>>> c3320cac8dd2c03387a2bdb8c96a7fd92089b24a
function callbackUrl() {
  return new URL(import.meta.env.BASE_URL, window.location.origin).href
}

export const kampusAuth = {
  async register(input: MemberRegistration) {
    const { data, error } = await getSupabaseClient().auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        emailRedirectTo: callbackUrl(),
        data: {
          app: 'kampuskopru', role: input.role, name: input.name.trim(),
          department: input.department.trim(), graduation_year: input.graduationYear,
          ...(input.role === 'student'
            ? { class: input.classYear }
            : { company: input.company, job_title: input.jobTitle, city: input.city }),
        },
      },
    })
    if (error) throw error
    return data
  },
  async login(email: string, password: string) {
    const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw error
    return data
  },
  async logout() {
    const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' })
    if (error) throw error
  },
  async resetPassword(email: string) {
    const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email.trim(), { redirectTo: callbackUrl() })
    if (error) throw error
  },
  async updatePassword(password: string) {
    const { error } = await getSupabaseClient().auth.updateUser({ password })
    if (error) throw error
  },
  onSessionChange(callback: Parameters<ReturnType<typeof getSupabaseClient>['auth']['onAuthStateChange']>[0]) {
    return getSupabaseClient().auth.onAuthStateChange(callback).data.subscription
  },
  async getSession() {
    const { data, error } = await getSupabaseClient().auth.getSession()
    if (error) throw error
    return data.session
  },
}
