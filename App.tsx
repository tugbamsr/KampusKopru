import React, { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AuditLogPanel } from './components/AuditLogPanel'
import {
  appendAuditLog,
  loadAuditLogs,
  saveAuditLogs,
  type AuditCategory,
  type AuditLogEntry,
  type AuditSeverity,
} from './lib/auditLog'
import { DigitalAlumniCardPanel } from './components/DigitalAlumniCardPanel'
import {
  buildDigitalCard,
  loadCardCheckLogs,
  loadDigitalCards,
  saveCardCheckLogs,
  saveDigitalCards,
  type CardCheckLog,
  type DigitalAlumniCard,
} from './lib/digitalAlumniCard'
import { MentoringImpactPanel } from './components/MentoringImpactPanel'
import {
  loadMentoringImpact,
  saveMentoringImpact,
  type GoalConfidenceLevel,
  type ImpactGoalCategory,
  type MentoringImpactRecord,
} from './lib/mentoringImpact'
import { VirtualCareerFairPanel } from './components/VirtualCareerFairPanel'
import {
  loadFairBooths,
  loadFairRequests,
  saveFairBooths,
  saveFairRequests,
  type FairBooth,
  type FairMeetingRequest,
  type FairRequestStatus,
  type FairSector,
} from './lib/virtualCareerFair'
import { BadgesAchievementsPanel } from './components/BadgesAchievementsPanel'
import { EventQrCheckInPanel } from './components/EventQrCheckInPanel'
import { MentoringReviewModal } from './components/MentoringReviewModal'
import { ReferralEndorsementsPanel } from './components/ReferralEndorsementsPanel'
import { MentoringProgressPanel } from './components/MentoringProgressPanel'
import { getSupabaseConfigStatus } from './supabase-config'
import { SettingsPanel } from './components/SettingsPanel'
import { AccessibilityPanel } from './components/AccessibilityPanel'
import {
  applyAccessibilityToDocument,
  loadAccessibilitySettings,
  saveAccessibilitySettings,
  type AccessibilitySettings,
} from './lib/accessibility'
import { InboxPanel } from './components/InboxPanel'
import { FollowingPanel } from './components/FollowingPanel'
import { SavedPanel } from './components/SavedPanel'
import { loadSaved, saveList, toggleSavedItem, type SavedItem } from './lib/saved'
import { ApplicationsPanel, type ApplicationRecord, type ApplicationStatus } from './components/ApplicationsPanel'
import { AlumniProfileModal, type EarnedBadgeItem } from './components/AlumniProfileModal'
import { CalendarPanel, type CalendarItem } from './components/CalendarPanel'
import { ProfileCompletionCard, type ProfileCompletionCriterion } from './components/ProfileCompletionCard'
import { AlumniAdvancedSearch } from './components/AlumniAdvancedSearch'
import { PrivacySafetyPanel } from './components/PrivacySafetyPanel'
import {
  loadPrivacySettings,
  savePrivacySettings,
  loadSafetyReports,
  saveSafetyReports,
  type PrivacySettings,
  type SafetyReport,
} from './lib/privacy'
import { getSmartMatches } from './lib/matching'
import { SmartMatchSection } from './components/SmartMatchSection'
import { CareerRoadmapPanel } from './components/CareerRoadmapPanel'
import { CompetencyAnalysisPanel } from './components/CompetencyAnalysisPanel'
import { InterviewSimulationPanel } from './components/InterviewSimulationPanel'
import { CvBuilderModal } from './components/CvBuilderModal'
import { CommunityFeedPanel } from './components/CommunityFeedPanel'
import { AdminAnalyticsPanel } from './components/AdminAnalyticsPanel'
import {
  getAlumniVerificationStatus,
  loadVerificationRequests,
  saveVerificationRequests,
  type VerificationRequest,
  type VerificationStatus,
} from './lib/alumniVerification'
import { loadFeedback, saveFeedback, type FeedbackItem } from './lib/feedback'
import { FeedbackPanel } from './components/FeedbackPanel'
import { ProjectBoardPanel } from './components/ProjectBoardPanel'
import {
  loadProjects,
  saveProjects,
  type ProjectCategory,
  type ProjectPosting,
  type ProjectRoleType,
} from './lib/projects'
import {
  loadCooperationApplications,
  loadCooperationPostings,
  saveCooperationApplications,
  saveCooperationPostings,
  type CooperationApplication,
  type CooperationPosting,
} from './lib/industryCooperation'
import { IndustryCooperationPanel } from './components/IndustryCooperationPanel'
import {
  loadSuccessStories,
  saveSuccessStories,
  type SuccessStory,
} from './lib/successStories'
import { SuccessStoriesPanel } from './components/SuccessStoriesPanel'
import {
  loadAlumniGroups,
  loadAlumniMeetups,
  saveAlumniGroups,
  saveAlumniMeetups,
  type AlumniGroup,
  type AlumniMeetup,
} from './lib/alumniGroups'
import { AlumniGroupsPanel } from './components/AlumniGroupsPanel'
import { SkillEndorsementsPanel } from './components/SkillEndorsementsPanel'
import type { EndorsableSkill, SkillEndorsement } from './lib/skillEndorsements'

const paths = {
  home: 'M3 10l9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 21v-7h6v7',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  coffee: 'M10 2v2 M14 2v2 M18 8h1a3 3 0 0 1 0 6h-1 M4 8h14v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z M2 22h20 M6 2v2',
  brief: 'M16 20h4a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12 M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2 M2 12h20 M10 12v2h4v-2',
  calendar: 'M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  map: 'M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  shield: 'M12 22s7-3 7-8V5l-7-3-7 3v9c0 5 7 8 7 8z M9 12l2 2 4-4',
  arrow: 'M5 12h14 M12 5l7 7-7 7',
  chevron: 'M9 18l6-6-6-6',
  down: 'M6 9l6 6 6-6',
  search: 'M19 19l-4-4 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  close: 'M6 6l12 12 M18 6L6 18',
  check: 'M5 12l4 4L19 6',
  sparkle: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z M19 3v4 M17 5h4',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v6l4 2',
  book: 'M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1 0-4h14 M8 7h8 M8 11h6',
  layers: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  building: 'M3 21h18 M5 21V7l7-4v18 M12 9h7v12 M8 9v1 M8 13v1 M8 17v1 M16 13v1 M16 17v1',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm-2 3 10 6 10-6',
  lock: 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm7 5v2',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  logout: 'M10 17l5-5-5-5m5 5H3m9-8h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7',
  bookmark: 'M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4z',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
} as const

type IconName = keyof typeof paths
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={paths[name]} />
    </svg>
  )
}

const roles = ['Öğrenci', 'Mezun', 'Üniversite Yöneticisi'] as const
type Role = typeof roles[number]
type MemberRole = Exclude<Role, 'Üniversite Yöneticisi'>
type Page = 'home' | 'alumni' | 'projects' | 'coffee' | 'jobs' | 'events' | 'community' | 'applications' | 'calendar' | 'profile' | 'settings' | 'privacy' | 'inbox' | 'following' | 'saved' | 'admin'
const routes: Record<Page, string> = {
  home: 'ana-sayfa',
  alumni: 'mezun-agi',
  projects: 'projeler',
  coffee: 'kahve-molasi',
  jobs: 'kariyer-firsatlari',
  events: 'etkinlikler',
  community: 'topluluk',
  applications: 'basvurularim',
  calendar: 'takvimim',
  profile: 'profilim',
  settings: 'ayarlar',
  privacy: 'gizlilik-ve-guvenlik',
  inbox: 'mesaj-kutum',
  following: 'takip-edilenler',
  saved: 'kaydedilenler',
  admin: 'yonetim',
}
const adminAllowedPages: Page[] = ['admin', 'profile', 'settings', 'privacy']
const pageFromHash = (role: Role): Page => {
  const target = (Object.keys(routes) as Page[]).find((key) => `#${routes[key]}` === window.location.hash)
  if (!target) return role === 'Üniversite Yöneticisi' ? 'admin' : 'home'
  if (role === 'Üniversite Yöneticisi') {
    return adminAllowedPages.includes(target) ? target : 'admin'
  }
  if (target === 'admin') return 'home'
  if (target === 'applications' && role === 'Mezun') return 'home'
  return target
}
const nav: {
  id: Page
  label: string
  icon: IconName
  alumniOnly?: boolean
  studentOrAdminOnly?: boolean
  adminOnly?: boolean
}[] = [
  { id: 'home', label: 'Ana Sayfa', icon: 'layers' },
  { id: 'alumni', label: 'Mezun Ağı', icon: 'users' },
  { id: 'projects', label: 'Projeler', icon: 'layers', studentOrAdminOnly: true },
  { id: 'coffee', label: 'Kahve Molası', icon: 'coffee' },
  { id: 'jobs', label: 'Kariyer Fırsatları', icon: 'brief', studentOrAdminOnly: true },
  { id: 'events', label: 'Etkinlikler', icon: 'calendar' },
  { id: 'community', label: 'Topluluk', icon: 'sparkle' },
  { id: 'admin', label: 'Yönetim Paneli', icon: 'shield', adminOnly: true },
]
const cities = ['İstanbul', 'Kocaeli', 'Gebze', 'Bursa', 'Sakarya', 'Bilecik']
const people = [
  { id: 'elif', name: 'Elif Kaya', title: 'Ürün Yöneticisi', company: 'Trendyol', city: 'İstanbul', industry: 'Teknoloji', department: 'Endüstri Mühendisliği', year: 2018, skills: ['Ürün stratejisi', 'Kullanıcı araştırması'], photo: 47, mentor: true, bio: 'Ürün ekiplerinde kullanıcı ihtiyaçlarını iş hedefleriyle buluşturuyorum. Ürün yönetimine geçiş, staj seçimi ve ilk iş görüşmeleri üzerine deneyimlerimi paylaşmayı seviyorum.' },
  { id: 'mert', name: 'Mert Yılmaz', title: 'Yazılım Mühendisi', company: 'Ford Otosan', city: 'Kocaeli', industry: 'Otomotiv', department: 'Bilgisayar Mühendisliği', year: 2019, skills: ['Yazılım geliştirme', 'Veri analizi'], photo: 12, mentor: true, bio: 'Üretim tesislerinde kullanılan yazılımlar geliştiriyorum. Teknik mülakatlara hazırlanma ve ilk yazılım projeni planlama konusunda yardımcı olabilirim.' },
  { id: 'zeynep', name: 'Zeynep Demir', title: 'İnsan Kaynakları Uzmanı', company: 'Bosch', city: 'Bursa', industry: 'İnsan Kaynakları', department: 'İşletme', year: 2020, skills: ['Yetenek kazanımı', 'Mülakat'], photo: 44, mentor: true, bio: 'Yeni mezun işe alımı ve yetenek programları üzerine çalışıyorum. Özgeçmişini birlikte inceleyebilir ve mülakatına hazırlanabiliriz.' },
  { id: 'can', name: 'Can Aydın', title: 'Ar-Ge Mühendisi', company: 'TÜBİTAK MAM', city: 'Gebze', industry: 'Teknoloji', department: 'Makine Mühendisliği', year: 2017, skills: ['Prototipleme', 'Proje yönetimi'], photo: 11, mentor: true, bio: 'Araştırma projelerini test edilebilir prototiplere dönüştürüyorum. Ar-Ge ekiplerine katılmak isteyen öğrencilerle görüşüyorum.' },
  { id: 'eda', name: 'Eda Çelik', title: 'Üretim Planlama Uzmanı', company: 'Toyota', city: 'Sakarya', industry: 'Otomotiv', department: 'Endüstri Mühendisliği', year: 2021, skills: ['Üretim planlama', 'Yalın üretim'], photo: 25, mentor: false, bio: 'Üretim planlama ve sürekli iyileştirme projelerinde görev alıyorum.' },
  { id: 'deniz', name: 'Deniz Koç', title: 'Süreç Mühendisi', company: 'Bien Seramik', city: 'Bilecik', industry: 'Üretim', department: 'Kimya Mühendisliği', year: 2018, skills: ['Kalite kontrol', 'Süreç tasarımı'], photo: 60, mentor: true, bio: 'Üretim süreçlerindeki kalite ve verimlilik çalışmalarına odaklanıyorum.' },
]
const jobs = [
  { id: 'j1', title: 'Yazılım Geliştirme Stajyeri', company: 'Ford Otosan', city: 'Kocaeli', type: 'Staj', text: 'Üretim teknolojileri ekibinde gerçek bir yazılım projesine katkı sağla. Bilgisayar mühendisliği öğrencilerine yönelik, sekiz haftalık bir program.' },
  { id: 'j2', title: 'Ürün Yönetimi Stajyeri', company: 'Trendyol', city: 'İstanbul', type: 'Staj', text: 'Kullanıcı araştırmalarına, ürün analizlerine ve yeni özelliklerin test edilmesine destek ol.' },
  { id: 'j3', title: 'Genç Yetenek — Üretim Mühendisi', company: 'Bosch', city: 'Bursa', type: 'İş', text: 'Yalın üretim projelerinde çalış ve deneyimli mühendislerden destek al. Yeni mezun başvurularına açık.' },
  { id: 'j4', title: 'Sürdürülebilir Kampüs Vaka Yarışması', company: 'KampüsKöprü', city: 'Gebze', type: 'Vaka Çalışması', text: 'Kampüste enerji kullanımına yönelik uygulanabilir bir çözüm tasarla ve önerini sektör profesyonellerine sun.' },
]
const jobTabs = [
  { id: '', label: 'Tüm İlanlar' },
  { id: 'Staj', label: 'Stajlar' },
  { id: 'İş', label: 'İş İlanları' },
  { id: 'Vaka Çalışması', label: 'Vaka Çalışmaları' },
]
const events = [
  { id: 'e1', title: 'YHT Mezun Buluşması', type: 'Ağ Buluşması', place: 'Gebze YHT Garı', offset: 5, hour: '15.00', text: 'Yüksek hızlı tren hattı üzerindeki üniversite mezunlarıyla tanış ve kariyer deneyimlerini paylaş.' },
  { id: 'e2', title: 'Ford Otosan Şirket Gezisi', type: 'Şirket Gezisi', place: 'Gölcük, Kocaeli', offset: 10, hour: '10.00', text: 'Üretim tesisini gez, mühendislerin günlük işlerini keşfet ve staj programını ekibinden dinle.' },
  { id: 'e3', title: 'Geleceğin Kariyerleri Zirvesi', type: 'Konferans', place: 'Kampüs Konferans Salonu', offset: 16, hour: '13.30', text: 'Teknoloji, üretim ve insan kaynakları ekipleriyle değişen kariyer yollarını konuş.' },
  { id: 'e4', title: 'Marmara Mezunları Akşamı', type: 'Mezun Buluşması', place: 'Kadıköy, İstanbul', offset: 23, hour: '18.30', text: 'Farklı dönemlerden mezunlarla bir araya gel ve yeni bağlantılar kur.' },
]
const templates = [
  { title: 'Özgeçmiş değerlendirmesi', text: 'Özgeçmişimde hangi deneyimleri öne çıkarmalıyım? Bu alana başvururken hangi becerileri somut örneklerle göstermemi önerirsiniz?' },
  { title: 'Mülakat hazırlığı', text: 'İlk mülakatımda ne tür sorularla karşılaşabilirim? Bir deneyimimi sonuçlarıyla birlikte nasıl anlatabilirim?' },
  { title: 'Kariyer yol haritası', text: 'Bu alana başlamak için önümüzdeki üç ayda hangi becerilere ve projelere öncelik vermeliyim?' },
]

type Profile = { name: string; email: string; department: string; bio: string; availability: string[]; phone?: string; classYear?: string; skills?: string; interests?: string; cv?: string; gradYear?: number; company?: string; profession?: string; city?: string }
type DemoCredential = { email: string; salt: string; verifier: string }
type Account = DemoCredential & { id: string; role: MemberRole; profile: Profile }
const demoIds: Record<Role, string> = { Öğrenci: 'demo-ogrenci', Mezun: 'demo-mezun', 'Üniversite Yöneticisi': 'demo-yonetici' }
const sessionKey = 'kampuskopru-session'
const emailKey = (email: string) => email.trim().toLowerCase()
const validEmail = (email: string) => email.length <= 120 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)
const schoolYears = ['Hazırlık', '1. Sınıf', '2. Sınıf', '3. Sınıf', '4. Sınıf', '5. Sınıf', '6. Sınıf', 'Lisansüstü']
const defaultProfiles: Record<Role, Profile> = {
  Öğrenci: { name: 'Ayşe Yıldız', email: '', department: 'Bilgisayar Mühendisliği', bio: '', availability: ['11:00', '14:00', '16:00'], classYear: '3. Sınıf', skills: 'Python, Veri analizi', interests: 'Yazılım geliştirme, Sürdürülebilir teknoloji', cv: 'Üniversite yazılım kulübünde etkinlik planlama aracının geliştirilmesine katkı sağladım.' },
  Mezun: { name: 'Elif Kaya', email: '', department: 'Endüstri Mühendisliği', bio: people[0].bio, availability: ['11:00', '14:00', '16:00'], skills: people[0].skills.join(', '), interests: 'Ürün yönetimi, Mentorluk' },
  'Üniversite Yöneticisi': { name: 'Selin Aksoy', email: '', department: 'Kariyer Merkezi', bio: '', availability: [] },
}
type RecordKind = 'mentoring' | 'application' | 'registration'
type Entry = { key: string; target: string; kind: RecordKind; owner: Role | 'Örnek Kayıt'; userId?: string; name: string; status: string; note?: string; date?: string; email?: string; minutes?: number }
type Panel = { kind: 'person' | 'booking' | 'job' | 'apply' | 'event' | 'account' | 'notifications' | 'search'; id?: string } | null

function readLocal<T>(key: string, fallback: T): T {
  try { const saved = localStorage.getItem(`kampuskopru-${key}`); return saved ? JSON.parse(saved) : fallback } catch { return fallback }
}
function useLocal<T,>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readLocal(key, fallback))
  useEffect(() => { try { localStorage.setItem(`kampuskopru-${key}`, JSON.stringify(value)) } catch { /* storage unavailable */ } }, [key, value])
  return [value, setValue] as const
}
function legacyAccounts(): Account[] {
  const credentials = readLocal<Partial<Record<MemberRole, DemoCredential>>>('credentials', {})
  const profiles = readLocal('profiles', defaultProfiles)
  return (['Öğrenci', 'Mezun'] as const).flatMap((role) => {
    const credential = credentials[role]
    return credential ? [{ ...credential, email: emailKey(credential.email), id: `legacy-${demoIds[role]}`, role, profile: { ...defaultProfiles[role], ...profiles[role], email: emailKey(credential.email) } }] : []
  })
}
function readSession() {
  try { return sessionStorage.getItem(sessionKey) ?? '' } catch { return '' }
}
function writeSession(id: string) {
  try { if (id) sessionStorage.setItem(sessionKey, id); else sessionStorage.removeItem(sessionKey) } catch { /* session remains in memory */ }
}
const dateAfter = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return d }
const toDateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const trMonths: Record<string, number> = {
  ocak: 0, şubat: 1, mart: 2, nisan: 3, mayıs: 4, haziran: 5,
  temmuz: 6, ağustos: 7, eylül: 8, ekim: 9, kasım: 10, aralık: 11,
}
const parseMeetingDate = (raw?: string): { dateKey: string; timeLabel?: string } => {
  if (!raw) return { dateKey: toDateKey(new Date()) }
  const [datePart, timePart] = raw.split('·').map((s) => s.trim())
  const match = datePart.match(/^(\d{1,2})\s+([a-zA-ZçğıöşüÇĞİÖŞÜ]+)\s+(\d{4})$/)
  if (match) {
    const dayNum = Number(match[1])
    const monthIndex = trMonths[match[2].toLocaleLowerCase('tr-TR')]
    const yearNum = Number(match[3])
    if (monthIndex !== undefined) {
      return { dateKey: toDateKey(new Date(yearNum, monthIndex, dayNum)), timeLabel: timePart }
    }
  }
  return { dateKey: toDateKey(new Date()), timeLabel: timePart }
}
const trDate = (d: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('tr-TR', options).format(d)
const meetingDate = (date: Date, time: string) => `${trDate(date, { day: 'numeric', month: 'long', year: 'numeric' })} · ${time}`
const slotMinutes = (time: string) => time === '11:00' ? 15 : 20
const slotEnd = (time: string) => `${time.split(':')[0]}:${slotMinutes(time)}`
const demoEntries: Entry[] = [
  { key: 'sample-1', target: 'elif', kind: 'mentoring', owner: 'Örnek Kayıt', name: 'Berk Arslan', status: 'Beklemede', date: meetingDate(dateAfter(2), '14:00'), note: 'Ürün yönetimi stajına nasıl hazırlanabileceğimi konuşmak istiyorum.' },
  { key: 'sample-2', target: 'j2', kind: 'application', owner: 'Örnek Kayıt', name: 'Duru Acar', status: 'Gönderildi', note: 'Kampüs kulübünde yürüttüğüm kullanıcı araştırması deneyimini geliştirmek istiyorum.' },
  { key: 'sample-3', target: 'e1', kind: 'registration', owner: 'Örnek Kayıt', name: 'Emre Tan', status: 'Kayıtlı' },
]
const norm = (value: string) => value.toLocaleLowerCase('tr-TR')
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toLocaleUpperCase('tr-TR')
const card = 'rounded-2xl border border-line bg-white shadow-[0_2px_8px_#142d4e06]'
const field = 'min-h-11 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy placeholder:text-muted'
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted'
const solid = `${button} bg-brand text-white hover:bg-navy`
const outline = `${button} border border-line bg-white text-brand hover:bg-blue-50`
const link = 'inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-extrabold text-brand hover:underline'

function Logo() {
  return <span className="flex items-center gap-2.5 text-left"><span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-brand text-white shadow-[0_3px_9px_#2463a633]"><svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d="M4 21h24M8 25V12m16 13V12M4 18c2-1 3-3 4-6 2 5 5 7 8 7s6-2 8-7c1 3 2 5 4 6M12 17v4m8-4v4M8 8v4m16-4v4"/></svg></span><span><strong className="block text-[19px] leading-tight font-extrabold tracking-[-.045em]">Kampüs<span className="text-brand">Köprü</span></strong><span className="block text-xs font-bold tracking-wide text-muted">Üniversite Kariyer Ağı</span></span></span>
}
function Avatar({ name, photo, big = false }: { name: string; photo?: number; big?: boolean }) {
  const [failed, setFailed] = useState(false)
  return <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#e1ebf9] font-extrabold text-brand ${big ? 'size-16 text-lg' : 'size-10 text-sm'}`} aria-hidden="true">{initials(name)}{photo && !failed ? <img className="absolute inset-0 size-full object-cover" src={`https://i.pravatar.cc/120?img=${photo}`} alt="" onError={() => setFailed(true)} /> : null}</span>
}
function Bridge() {
  return <svg aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 h-full w-[67%] opacity-35 sm:opacity-80" viewBox="0 0 710 290" preserveAspectRatio="xMaxYMid slice" fill="none">
    <defs>
      <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0v26" stroke="#98caff" strokeOpacity=".15"/></pattern>
      <radialGradient id="gridFade"><stop stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id="fade"><ellipse cx="500" cy="142" rx="370" ry="210" fill="url(#gridFade)"/></mask>
      <linearGradient id="deck" x1="85" y1="210" x2="680" y2="185" gradientUnits="userSpaceOnUse"><stop stopColor="#75b7ff" stopOpacity="0"/><stop offset=".48" stopColor="#91caff"/><stop offset="1" stopColor="#c0e3ff"/></linearGradient>
      <linearGradient id="water" x1="130" y1="250" x2="710" y2="250" gradientUnits="userSpaceOnUse"><stop stopColor="#60a5fa" stopOpacity="0"/><stop offset="1" stopColor="#81bbff" stopOpacity=".5"/></linearGradient>
    </defs>
    <path d="M0 0h710v290H0z" fill="url(#grid)" mask="url(#fade)"/>
    <circle cx="563" cy="103" r="70" stroke="#8ccaff" strokeOpacity=".22"/><circle cx="563" cy="103" r="95" stroke="#8ccaff" strokeOpacity=".13"/>
    <path d="M275 212v-26h23v13h13v-29h21v-16h8v16h15v36h13v-22h29v17h16v-42h19v25h19v-13h22v40h12v-51h16v-14h11v14h12v53m38-3v-32h22v16h14v-37h24v-13h6v13h12v53" stroke="#80baff" strokeOpacity=".34"/>
    <path d="M100 220 710 186m-590 43 590-33M308 217v-74l9-6v79m74-3V98l14-9v123m134-8V73l18-12v142m80-6v-99l14-9v107" stroke="url(#deck)" strokeWidth="2"/>
    <path d="M116 219c99-3 157-29 192-76m9-6c26 46 46 42 74-39m14-9c47 120 96 79 134-16m18-12c31 87 55 99 80 37m14-9c16 54 35 69 59 75m-484 50v-18m27 16v-28m27 27v-45m52 42v-56m17 55v-44m18 43v-56m59 53v-64m24 62v-45m25 44v-43m24 41v-54m21 53v-86m54 82v-88m21 87v-54m20 52v-48m66 44v-49m18 48v-34" stroke="url(#deck)" strokeOpacity=".78"/>
    <path d="M185 249h125m18 0h173m20 0h160m-431 13h132m18 0h135m18 0h91m-357 12h213m23 0h127m-417-39h154m22 0h109m17 0h93" stroke="url(#water)" strokeLinecap="round"/>
    <path d="m372 63 76-21 63 24 69-35 97 23M448 42l31 59m101-70 35 45" stroke="#9acdff" strokeOpacity=".43" strokeDasharray="3 5"/>
    {[ [372,63], [448,42], [511,66], [580,31], [677,54], [479,101], [615,76] ].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="8" fill="#81c1ff" fillOpacity=".19"/><circle cx={x} cy={y} r="3" fill="#a2d5ff"/></g>)}
  </svg>
}
function Tag({ children, color = 'blue' }: { children: ReactNode; color?: 'blue' | 'green' | 'amber' | 'purple' }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${color === 'green' ? 'bg-emerald-50 text-emerald-800' : color === 'amber' ? 'bg-amber-50 text-amber-900' : color === 'purple' ? 'bg-violet-50 text-violet-800' : 'bg-[#eaf2fc] text-[#204f83]'}`}>{children}</span>
}
function VerifiedBadge({ status }: { status: VerificationStatus }) {
  if (status === 'verified') {
    return <Tag color="green"><Icon name="check" size={13} />Doğrulanmış Mezun</Tag>
  }
  if (status === 'pending') {
    return <Tag color="amber">Onay Bekliyor</Tag>
  }
  if (status === 'rejected') {
    return <Tag color="amber">Reddedildi</Tag>
  }
  return null
}
function BlockTitle({ title, description, action, onAction }: { title: string; description?: string; action?: string; onAction?: () => void }) {
  return <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-0"><div><h2 className="text-xl font-extrabold tracking-[-.035em]">{title}</h2>{description && <p className="mt-1 text-sm font-medium text-muted">{description}</p>}</div>{action && <button className={link} onClick={onAction}>{action}<Icon name="arrow" size={16} /></button>}</div>
}
function PageTitle({ title, description, icon }: { title: string; description: string; icon: IconName }) {
  return <div className="mb-6 flex items-start gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#e4effb] text-brand"><Icon name={icon} size={24}/></span><div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1><p className="mt-1 text-sm font-medium text-muted">{description}</p></div></div>
}
function Empty({ children }: { children: ReactNode }) { return <p className={`${card} p-5 text-sm font-semibold text-muted`}>{children}</p> }
function SupabaseConfigNotice() {
  const status = getSupabaseConfigStatus()
  if (status.configured) return null
  return <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-semibold text-amber-900">{status.error}</p>
}
function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="grid gap-1.5 text-sm font-extrabold">{label}{children}</label> }
const hex = (bytes: Uint8Array) => Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('')
async function passwordVerifier(password: string, salt: string) {
  const encoder = new TextEncoder()
  const key = await window.crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  return hex(new Uint8Array(await window.crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 150000 }, key, 256)))
}

function AuthScreen({ accounts, onSave, onEnter, initialMessage }: { accounts: Account[]; onSave: (account: Account, registering: boolean) => void; onEnter: (role: Role, id?: string) => void; initialMessage: string }) {
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login')
  const [member, setMember] = useState<MemberRole>('Öğrenci')
  const [email, setEmail] = useState('')
  const [visiblePassword, setVisiblePassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(initialMessage ? { text: initialMessage, error: false } : null)
  const heading = useRef<HTMLHeadingElement>(null)
  const pending = useRef(false)
  const changeMode = (next: typeof mode) => {
    setMode(next); setFeedback(null); setVisiblePassword(false)
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
  }
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (pending.current) return
    setFeedback(null)
    const values = new FormData(e.currentTarget)
    const get = (key: string) => String(values.get(key) ?? '').trim()
    const address = emailKey(get('email'))
    const password = String(values.get('password') ?? '')
    const previous = accounts.find((a) => a.role === member && a.email === address)
    const error = (text: string, input?: string) => {
      setFeedback({ text, error: true })
      if (input) (e.currentTarget?.elements.namedItem(input) as HTMLElement | null)?.focus()
    }
    if (!validEmail(address)) { error('Geçerli bir e-posta adresi gir.', 'email'); return }
    if (!password.trim() || password.length > 128) { error('1–128 karakter arasında geçerli bir şifre gir.', 'password'); return }
    if (mode !== 'login' && (password.length < 8 || !/\p{L}/u.test(password) || !/[0-9]/.test(password))) { error('Şifre en az 8 karakter, bir harf ve bir rakam içermeli.', 'password'); return }
    if (mode !== 'login' && password !== values.get('confirmation')) { error('Şifreler eşleşmiyor.', 'confirmation'); return }
    if (mode === 'register') {
      if (accounts.some((a) => a.email === address)) { error('Bu e-posta adresiyle zaten bir demo hesabı var.', 'email'); return }
      if (get('fullName').length < 2 || get('department').length < 2) { error('Ad soyad ve bölüm alanlarını doldur.'); return }
      if (member === 'Öğrenci' && !schoolYears.includes(get('classYear'))) { error('Sınıfını seç.', 'classYear'); return }
      const year = Number(get('gradYear'))
      if (member === 'Mezun' && (!Number.isInteger(year) || year < 1950 || year > new Date().getFullYear() || !get('company') || !get('profession') || ![...cities, 'Diğer'].includes(get('city')))) { error('Geçerli bir mezuniyet yılı gir; şirket, meslek ve şehir bilgilerini doldur.'); return }
    } else if (!previous) {
      error(mode === 'reset' ? 'Bu rol ve e-posta için bu tarayıcıda bir hesap bulunamadı.' : 'Seçilen rol, e-posta veya şifre eşleşmedi. Hesap oluşturabilir ya da demo girişi yapabilirsin.')
      return
    }
    pending.current = true
    setBusy(true)
    try {
      if (mode === 'login' && previous) {
        if (await passwordVerifier(password, previous.salt) !== previous.verifier) { error('E-posta veya şifre eşleşmedi.'); return }
        onEnter(member, previous.id)
      } else {
        const salt = hex(window.crypto.getRandomValues(new Uint8Array(16)))
        if (mode === 'register') {
          const verifier = await passwordVerifier(password, salt)
          onSave({ id: `user-${salt}`, role: member, email: address, salt, verifier, profile: {
            name: get('fullName'), email: address, department: get('department'), bio: '',
            availability: member === 'Mezun' ? [...defaultProfiles.Mezun.availability] : [],
            skills: '', cv: '',
            ...(member === 'Öğrenci' ? { classYear: get('classYear'), interests: get('interests') } : { company: get('company'), profession: get('profession'), city: get('city'), gradYear: Number(get('gradYear')) }),
          } }, true)
        } else if (previous) {
          onSave({ ...previous, salt, verifier: await passwordVerifier(password, salt) }, false)
        }
        changeMode('login')
        setFeedback({ error: false, text: mode === 'register' ? 'Demo hesabın oluşturuldu. E-posta ve şifrenle giriş yapabilirsin.' : 'Demo şifren güncellendi. Yeni şifrenle giriş yapabilirsin.' })
      }
    } catch {
      error('Bu tarayıcıda işlem tamamlanamadı. Şifresiz demo girişini kullanabilirsin.')
    } finally { pending.current = false; setBusy(false) }
  }

  return <div className="flex min-h-screen flex-col bg-canvas">
    <header className="border-b border-line bg-white"><div className="mx-auto flex min-h-[68px] max-w-[1216px] items-center justify-between gap-3 px-4 sm:px-8"><Logo/><Tag><Icon name="sparkle" size={14}/> Pilot Sürüm</Tag></div></header>
    <main className="mx-auto flex w-full max-w-[1216px] flex-1 flex-col justify-center px-4 py-5 sm:px-8 sm:py-9">
      <div className={`${card} grid overflow-hidden lg:grid-cols-[minmax(0,.94fr)_minmax(0,1.06fr)]`}>
        <section aria-label="KampüsKöprü’ye hoş geldin" className="relative isolate flex min-h-[166px] flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,#142d4e_25%,#173c69_68%,#2463a6_100%)] px-6 py-6 text-white sm:px-9 lg:min-h-[620px] lg:px-11 lg:py-11">
          <div className="absolute inset-x-0 bottom-0 h-[210px] lg:-left-32 lg:h-[345px]"><Bridge/></div>
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#8cb9ee]/45 bg-[#1d4878] px-3 py-1.5 text-xs font-extrabold tracking-[.1em] text-[#e1efff]"><Icon name="users" size={15}/> ÜNİVERSİTE KARİYER AĞI</span>
            <p className="mt-3 max-w-sm text-2xl leading-[1.13] font-extrabold tracking-[-.04em] sm:text-3xl lg:mt-7 lg:text-[45px]">Geçmişin Deneyimi, Geleceğin Kariyeri.</p>
            <p className="mt-2 max-w-[320px] text-sm leading-relaxed font-semibold text-[#deedff] lg:mt-4 lg:text-base">Mezunlarla tanış, deneyimlerinden öğren ve kariyer fırsatlarını keşfet.</p>
          </div>
          <div className="relative hidden flex-wrap gap-x-5 gap-y-2 border-t border-[#8cb9ee]/40 pt-4 text-sm font-bold text-[#deedff] lg:flex"><span className="inline-flex items-center gap-2"><Icon name="users" size={16}/> Mezun Ağı</span><span className="inline-flex items-center gap-2"><Icon name="coffee" size={16}/> Mentorluk</span><span className="inline-flex items-center gap-2"><Icon name="brief" size={16}/> Kariyer</span></div>
        </section>
        <section aria-labelledby="auth-heading" className="flex min-w-0 flex-col justify-center px-5 py-6 sm:px-9 sm:py-8 lg:px-11">
          <div className="mx-auto w-full max-w-[470px]">
            <span className="mb-3 grid size-11 place-items-center rounded-xl bg-[#e8f1fc] text-brand"><Icon name={mode === 'register' ? 'user' : 'lock'} size={21}/></span>
            <h1 id="auth-heading" ref={heading} tabIndex={-1} className="text-[28px] leading-tight font-extrabold tracking-[-.045em] sm:text-[34px]">{mode === 'register' ? 'Hesap Oluştur' : mode === 'reset' ? 'Şifreni Yenile' : 'Hoş geldin'}</h1>
            <p className="mt-1.5 text-sm leading-relaxed font-semibold text-muted">{mode === 'register' ? 'Öğrenci veya mezun olarak demo profilini oluştur.' : mode === 'reset' ? 'Bu tarayıcıda oluşturduğun hesabın şifresini yenile. E-posta gönderilmez.' : 'İlerlemeden önce rolünü seç ve hesabına giriş yap.'}</p>
            <fieldset disabled={busy} className="mt-4">
              <legend className="mb-1.5 text-sm font-extrabold">Rolün</legend>
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-canvas p-1">
                {(['Öğrenci', 'Mezun'] as const).map((r) => <button key={r} type="button" aria-pressed={member === r} className={`${button} px-2 ${member === r ? 'bg-white text-brand shadow-sm ring-1 ring-line' : 'text-muted hover:bg-white/70'}`} onClick={() => { if (member !== r) { setMember(r); setEmail(''); setVisiblePassword(false); setFeedback(null) } }}><Icon name={r === 'Öğrenci' ? 'book' : 'users'} size={17}/>{r}</button>)}
              </div>
            </fieldset>
            <form key={`${member}-${mode}`} onSubmit={submit} noValidate aria-busy={busy} className="mt-4 grid gap-3">
              {mode === 'register' && <Field label="Ad Soyad"><input className={field} name="fullName" autoComplete="name" required maxLength={64} placeholder="Örn. Ayşe Yıldız"/></Field>}
              <Field label={mode === 'register' && member === 'Öğrenci' ? 'Üniversite e-postası' : 'E-posta'}><span className="relative block"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="mail" size={17}/></span><input className={`${field} pl-10`} type="email" name="email" autoComplete="username" required maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={member === 'Öğrenci' ? 'ad@universite.edu.tr' : 'ad@ornek.com'}/></span></Field>
              <div><label className="block text-sm font-extrabold" htmlFor="auth-password">{mode === 'reset' ? 'Yeni şifre' : 'Şifre'}</label><div className="relative mt-1.5"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="lock" size={16}/></span><input id="auth-password" className={`${field} pr-12 pl-10`} type={visiblePassword ? 'text' : 'password'} name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'login' ? undefined : 8} maxLength={128} placeholder={mode === 'login' ? 'Şifreni yaz' : 'En az 8 karakter'}/><button type="button" aria-label={visiblePassword ? 'Şifreyi gizle' : 'Şifreyi göster'} aria-pressed={visiblePassword} onClick={() => setVisiblePassword(!visiblePassword)} className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-muted hover:bg-canvas"><Icon name="eye" size={18}/></button></div></div>
              {mode !== 'login' && <Field label="Şifre tekrarı"><input className={field} type={visiblePassword ? 'text' : 'password'} name="confirmation" required maxLength={128} autoComplete="new-password" placeholder="Şifreni tekrar yaz"/></Field>}
              {mode === 'register' && <div className="grid gap-3 sm:grid-cols-2">
                <Field label={member === 'Öğrenci' ? 'Bölüm' : 'Mezun olunan bölüm'}><input className={field} name="department" required maxLength={90} placeholder="Örn. Endüstri Mühendisliği"/></Field>
                {member === 'Öğrenci' ? <><Field label="Sınıf"><select className={field} name="classYear" required defaultValue=""><option value="">Sınıfını seç</option>{schoolYears.map((year) => <option key={year}>{year}</option>)}</select></Field><div className="sm:col-span-2"><Field label="İlgi alanları"><input className={field} name="interests" maxLength={200} placeholder="Örn. Yazılım geliştirme, Veri analizi"/></Field></div></> : <>
                  <Field label="Mezuniyet yılı"><input className={field} type="number" name="gradYear" required min={1950} max={new Date().getFullYear()} placeholder="Örn. 2021"/></Field>
                  <Field label="Şirket"><input className={field} name="company" required maxLength={90} placeholder="Şirket adı"/></Field>
                  <Field label="Meslek"><input className={field} name="profession" required maxLength={90} placeholder="Örn. Ürün Yöneticisi"/></Field>
                  <Field label="Şehir"><select className={field} name="city" required defaultValue=""><option value="">Şehir seç</option>{[...cities, 'Diğer'].map((city) => <option key={city}>{city}</option>)}</select></Field>
                </>}
              </div>}
              {mode === 'login' && <button type="button" className={`${link} justify-self-end`} disabled={busy} onClick={() => changeMode('reset')}>Şifremi Unuttum</button>}
              {feedback && <p role={feedback.error ? 'alert' : 'status'} className={`rounded-xl px-3 py-2 text-sm font-semibold ${feedback.error ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-800'}`}>{feedback.text}</p>}
              <button type="submit" className={`${solid} w-full`} disabled={busy}>{busy ? 'İşleniyor…' : mode === 'register' ? 'Hesap Oluştur' : mode === 'reset' ? 'Demo Şifresini Yenile' : 'Giriş Yap'}<Icon name="arrow" size={17}/></button>
            </form>
            {mode === 'login' ? <>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 text-sm font-semibold text-muted"><span>Henüz bir hesabın yok mu?</span><button type="button" className={link} disabled={busy} onClick={() => changeMode('register')}>Hesap Oluştur</button></div>
              <div className="mt-2 grid gap-2 rounded-xl border border-line bg-canvas p-3">
                <p className="flex items-center gap-2 text-sm font-extrabold text-navy"><Icon name="sparkle" size={17}/> Hesap oluşturmadan keşfet</p>
                <div className="flex flex-wrap gap-2"><button type="button" disabled={busy} className={`${outline} flex-1 px-2`} onClick={() => onEnter(member)}>Demo Girişi Yap</button><button type="button" disabled={busy} className={`${outline} flex-1 px-2`} onClick={() => onEnter('Üniversite Yöneticisi')}><Icon name="shield" size={16}/> Yönetici Demosu</button></div>
              </div>
            </> : <div className="mt-2"><button type="button" disabled={busy} className={link} onClick={() => changeMode('login')}>Giriş ekranına dön</button></div>}
          </div>
        </section>
      </div>
      <p className="mt-4 text-center text-sm font-semibold text-muted">Pilot sürüm · Demo hesapları yalnızca bu tarayıcıda saklanır. Gerçek şifreni kullanma.</p>
      <SupabaseConfigNotice />
    </main>
  </div>
}
function JobTabs({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  return <div ref={ref} role="tablist" aria-label="İlan kategorileri" className={`${card} mb-4 flex flex-wrap gap-1 p-2`}>
    {jobTabs.map((tab, index) => <button key={tab.id} id={`job-tab-${index}`} type="button" role="tab" aria-selected={value === tab.id} aria-controls="job-results" tabIndex={value === tab.id ? 0 : -1} onClick={() => onChange(tab.id)} onKeyDown={(e) => {
      const next = e.key === 'ArrowRight' ? (index + 1) % jobTabs.length : e.key === 'ArrowLeft' ? (index + jobTabs.length - 1) % jobTabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? jobTabs.length - 1 : -1
      if (next < 0) return
      e.preventDefault()
      onChange(jobTabs[next].id)
      ref.current?.querySelector<HTMLButtonElement>(`#job-tab-${next}`)?.focus()
    }} className={`${button} ${value === tab.id ? 'bg-[#e8f1fc] text-[#1c5796]' : 'text-muted hover:bg-canvas hover:text-navy'}`}>{tab.label}</button>)}
  </div>
}
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const dialog = ref.current; if (dialog && !dialog.open) dialog.showModal(); return () => { if (dialog?.open) dialog.close() } }, [])
  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => { if (e.target === e.currentTarget) close() }} className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-xl overflow-auto rounded-2xl border border-line bg-white p-0 text-navy shadow-2xl backdrop:bg-navy/55"><div className="p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-3"><h2 id="modal-title" className="text-xl font-extrabold tracking-tight">{title}</h2><button type="button" aria-label="Kapat" onClick={close} className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-canvas"><Icon name="close" /></button></div>{children}</div></dialog>
}

const markers = [
  { city: 'İstanbul', x: 31, y: 25 }, { city: 'Kocaeli', x: 61, y: 22 }, { city: 'Gebze', x: 47, y: 42 },
  { city: 'Bursa', x: 34, y: 74 }, { city: 'Sakarya', x: 81, y: 36 }, { city: 'Bilecik', x: 70, y: 76 },
]
function MarmaraMap({ city, onCity }: { city: string; onCity: (city: string) => void }) {
  return <div role="group" aria-label="Marmara Bölgesi şehir seçimi" className="relative min-h-[265px] overflow-hidden rounded-xl border border-line bg-[#dbeefa] sm:min-h-[310px]">
    <svg aria-hidden="true" viewBox="0 0 720 310" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <defs><pattern id="mapgrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0v30" stroke="#668dad" strokeOpacity=".19" fill="none"/></pattern></defs>
      <path d="M0 0h720v310H0v-72l50-36 22-4 30 16 35-4 37-26 39 4 28-15 35 8 45-35 43-1 29-17-38 5-32-6-24-17-25 4-22-15-44 3-33-20-42 13-23-4-47 29-34-8L0 119V0z" fill="#eef4ed" stroke="#9cbed1" strokeWidth="2"/>
      <path d="M209 0l10 45 37 52M352 0l-16 63 28 65m109-128-12 58 18 79-42 58 13 115M612 0l-17 60 22 47-31 68 26 135M210 184l28 43-13 83m108-164 31 46-17 61 20 57" stroke="#bacdc9" strokeWidth="1.5" fill="none"/>
      <path d="M140 45l79 26 117 55 100-54 146 38m-246 16-72 105 233 5 85-126" stroke="#537ea4" strokeOpacity=".48" strokeDasharray="5 6" strokeWidth="2" fill="none"/><path d="M0 0h720v310H0z" fill="url(#mapgrid)"/>
    </svg>
    <span className="absolute bottom-3 left-3 rounded-md bg-white/95 px-2 py-1 text-xs font-bold text-muted">Marmara Bölgesi · Şematik harita</span>
    {markers.map((m) => <button key={m.city} style={{ left: `${m.x}%`, top: `${m.y}%` }} aria-pressed={city === m.city} onClick={() => onCity(city === m.city ? '' : m.city)} className={`absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border px-2 text-xs font-extrabold shadow-sm sm:px-3 ${city === m.city ? 'border-brand bg-brand text-white' : 'border-line bg-white text-navy hover:bg-blue-50'}`}><Icon name="map" size={14}/>{m.city}</button>)}
  </div>
}

class ReviewErrorBoundary extends React.Component<{ children: React.ReactNode; onClose: () => void }, { error: string | null }> {
  state = { error: null as string | null }
  static getDerivedStateFromError(err: unknown) { return { error: err instanceof Error ? err.message : 'Değerlendirme penceresi açılamadı.' } }
  render() {
    if (this.state.error) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md space-y-3 rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-extrabold text-slate-900">Pencere Açılamadı</h3>
            <p className="text-sm text-red-700">{this.state.error}</p>
            <button type="button" onClick={this.props.onClose} className="rounded-xl bg-blue-900 px-4 py-2 text-sm font-bold text-white">Kapat</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
type AlumniRatingRow = {
  profile_id: string
  avg_rating?: number | string
  review_count?: number | string
}

async function fetchAlumniDirectory(): Promise<AlumniRatingRow[]> {
  try {
    const raw = localStorage.getItem('kk_reviews')
    if (!raw) return []
    const parsed = JSON.parse(raw) as Array<{ alumniId?: string; rating?: number }>
    if (!Array.isArray(parsed)) return []

    const grouped = new Map<string, { sum: number; count: number }>()
    for (const item of parsed) {
      if (!item?.alumniId || typeof item.rating !== 'number') continue
      const current = grouped.get(item.alumniId) ?? { sum: 0, count: 0 }
      grouped.set(item.alumniId, {
        sum: current.sum + item.rating,
        count: current.count + 1,
      })
    }

    return Array.from(grouped.entries()).map(([profile_id, { sum, count }]) => ({
      profile_id,
      avg_rating: sum / count,
      review_count: count,
    }))
  } catch {
    return []
  }
}
export default function App() {
  const [sessionId, setSessionId] = useState(readSession)
  const [accounts, setAccounts] = useLocal<Account[]>('accounts-v2', legacyAccounts())
  const account = accounts.find((a) => a.id === sessionId)
  const demoRole = roles.find((r) => demoIds[r] === sessionId)
  const role = account?.role ?? demoRole ?? 'Öğrenci'
  const authenticated = Boolean(account || demoRole)
  const [authMessage, setAuthMessage] = useState('')
  const [profiles, setProfiles] = useLocal('profiles', defaultProfiles)
  const [entries, setEntries] = useLocal<Entry[]>('entries', demoEntries)
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => loadAuditLogs())
  const [skillEndorsements, setSkillEndorsements] = useLocal<SkillEndorsement[]>('skill-endorsements', [])
  const [endorseTargetId, setEndorseTargetId] = useState<string>(demoIds.Öğrenci)
  const [projects, setProjects] = useState<ProjectPosting[]>(() => loadProjects())
  const [coopPostings, setCoopPostings] = useState<CooperationPosting[]>(() => loadCooperationPostings())
  const [coopApplications, setCoopApplications] = useState<CooperationApplication[]>(() => loadCooperationApplications())
  const [successStories, setSuccessStories] = useState<SuccessStory[]>(() => loadSuccessStories())
  const [alumniGroups, setAlumniGroups] = useState<AlumniGroup[]>(() => loadAlumniGroups())
  const [alumniMeetups, setAlumniMeetups] = useState<AlumniMeetup[]>(() => loadAlumniMeetups())
  const [page, setPage] = useState<Page>(() => pageFromHash(role))
  const [panel, setPanel] = useState<Panel>(null)
  const [cvBuilderOpen, setCvBuilderOpen] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [toast, setToast] = useState('')
  const [a11y, setA11y] = useState<AccessibilitySettings>(() => loadAccessibilitySettings())
  const mainRef = useRef<HTMLElement>(null)
  const [followedIds, setFollowedIds] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('kk_following') || '[]') } catch { return [] } })
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => loadSaved())
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>(() => loadPrivacySettings())
  const [safetyReports, setSafetyReports] = useState<SafetyReport[]>(() => loadSafetyReports())
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>(() => loadVerificationRequests())
  const [digitalCards, setDigitalCards] = useState<Record<string, DigitalAlumniCard>>(() => loadDigitalCards())
  const [cardCheckLogs, setCardCheckLogs] = useState<CardCheckLog[]>(() => loadCardCheckLogs())
  const [impactRecords, setImpactRecords] = useState<MentoringImpactRecord[]>(() => loadMentoringImpact())
  const [fairBooths, setFairBooths] = useState<FairBooth[]>(() => loadFairBooths())
  const [fairRequests, setFairRequests] = useState<FairMeetingRequest[]>(() => loadFairRequests())
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>(() => loadFeedback())
  const [evidenceNote, setEvidenceNote] = useState('')
  const [reviewerNotes, setReviewerNotes] = useState<Record<string, string>>({})
  useEffect(() => { saveProjects(projects) }, [projects])
  useEffect(() => { saveCooperationPostings(coopPostings) }, [coopPostings])
  useEffect(() => { saveCooperationApplications(coopApplications) }, [coopApplications])
  useEffect(() => { saveSuccessStories(successStories) }, [successStories])
  useEffect(() => { saveAlumniGroups(alumniGroups) }, [alumniGroups])
  useEffect(() => { saveAlumniMeetups(alumniMeetups) }, [alumniMeetups])
  useEffect(() => { savePrivacySettings(privacySettings) }, [privacySettings])
  useEffect(() => { saveSafetyReports(safetyReports) }, [safetyReports])
  useEffect(() => { saveVerificationRequests(verificationRequests) }, [verificationRequests])
  useEffect(() => { saveDigitalCards(digitalCards) }, [digitalCards])
  useEffect(() => { saveCardCheckLogs(cardCheckLogs) }, [cardCheckLogs])
  useEffect(() => { saveMentoringImpact(impactRecords) }, [impactRecords])
  useEffect(() => { saveFairBooths(fairBooths) }, [fairBooths])
  useEffect(() => { saveFairRequests(fairRequests) }, [fairRequests])
  useEffect(() => { saveFeedback(feedbackItems) }, [feedbackItems])
  useEffect(() => {
    saveAccessibilitySettings(a11y)
    applyAccessibilityToDocument(a11y)
  }, [a11y])
  useEffect(() => {
    if (!a11y.keyboardShortcuts) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (panel) setPanel(null)
        else if (cvBuilderOpen) setCvBuilderOpen(false)
        else if (mobile) setMobile(false)
      }
      if (e.altKey && e.key === '1') {
        e.preventDefault()
        mainRef.current?.focus({ preventScroll: false })
        mainRef.current?.scrollIntoView({ behavior: 'auto' })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [a11y.keyboardShortcuts, panel, cvBuilderOpen, mobile])
  const [themeMode] = useState<'light' | 'dark' | 'contrast'>(() => { try { const v = localStorage.getItem('kk_theme'); return v === 'dark' || v === 'contrast' ? v : 'light' } catch { return 'light' } })
  useEffect(() => { try { localStorage.setItem('kk_theme', themeMode); document.documentElement.dataset.theme = themeMode; document.documentElement.classList.toggle('dark', themeMode === 'dark') } catch {} }, [themeMode])
  const [staffAuthEmail, setStaffAuthEmail] = useState('')
  const [staffAuthPass, setStaffAuthPass] = useState('')
  const [toastError, setToastError] = useState(false)
  const [city, setCity] = useState('')
  const [industry, setIndustry] = useState('')
  const [alumniQuery, setAlumniQuery] = useState('')
  const [companyFilter, setCompanyFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [skillFilter, setSkillFilter] = useState('')
  const [jobQuery, setJobQuery] = useState('')
  const [jobType, setJobType] = useState('')
  const [jobCity, setJobCity] = useState('')
  const [globalQuery, setGlobalQuery] = useState('')
  const [recordFilter, setRecordFilter] = useState<'' | RecordKind>('')
  const [day, setDay] = useState(0)
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [chooseRole, setChooseRole] = useState<Role>(role)
  const [create, setCreate] = useState(false)
  const resultsRef = useRef<HTMLHeadingElement>(null)
  const [markerJump, setMarkerJump] = useState(0)
  const profile = account?.profile ?? { ...defaultProfiles[role], ...profiles[role] }
  const logAudit = (
    input: {
      category: AuditCategory
      action: string
      targetType: string
      targetId?: string
      targetLabel?: string
      severity?: AuditSeverity
      details?: string
      actorId?: string
      actorName?: string
      actorRole?: string
    },
  ) => {
    setAuditLogs((prev) =>
      appendAuditLog(prev, {
        actorId: input.actorId ?? (sessionId || 'anonymous'),
        actorName: input.actorName ?? profile.name,
        actorRole: input.actorRole ?? role,
        category: input.category,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        targetLabel: input.targetLabel,
        severity: input.severity ?? 'info',
        details: input.details,
      }),
    )
  }
  const toggleBlockUser = (id: string, name: string) => {
    const blocked = privacySettings.blockedIds.includes(id)
    setPrivacySettings((prev) => {
      const nextBlocked = prev.blockedIds.includes(id)
      announce(nextBlocked ? `${name} için engel kaldırıldı.` : `${name} engellendi.`)
      return {
        ...prev,
        blockedIds: nextBlocked ? prev.blockedIds.filter((x) => x !== id) : [...prev.blockedIds, id],
      }
    })
    logAudit({
      category: 'privacy',
      action: blocked ? 'Kullanıcı engeli kaldırıldı' : 'Kullanıcı engellendi',
      targetType: 'user',
      targetId: id,
      targetLabel: name,
      severity: 'warning',
    })
  }
  type CustomMeeting = { id: string; dateKey: string; timeLabel: string; title: string; subtitle: string }
  const [customMeetings, setCustomMeetings] = useState<CustomMeeting[]>(() => {
    try { return JSON.parse(localStorage.getItem('kk_calendar_notes') || '[]') } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('kk_calendar_notes', JSON.stringify(customMeetings)) } catch {}
  }, [customMeetings])
  const handleToggleSave = (item: Omit<SavedItem, 'savedAt'>) => {
    setSavedItems((prev) => {
      const res = toggleSavedItem(prev, item)
      announce(res.saved ? `${item.title} kaydedildi.` : `${item.title} kaydedilenlerden çıkarıldı.`)
      return res.items
    })
  }
  useEffect(() => { try { localStorage.setItem('kk_following', JSON.stringify(followedIds)) } catch {} }, [followedIds])
  const toggleFollow = (id: string, name: string) => {
    setFollowedIds((prev) => {
      const has = prev.includes(id)
      announce(has ? `${name} takipten çıkarıldı.` : `${name} takip ediliyor.`)
      return has ? prev.filter((x) => x !== id) : [...prev, id]
    })
  }
  const hasPhoto = Boolean(profile.name.trim() && (role === 'Mezun' ? true : profile.email?.trim() || profile.bio?.trim()))
  const profileCompletion: ProfileCompletionCriterion[] = [
    { id: 'photo', label: 'Profil fotoğrafı / kimlik', weight: 20, done: hasPhoto, fieldName: 'name' },
    { id: 'department', label: 'Bölüm', weight: 20, done: Boolean(profile.department?.trim()), fieldName: 'department' },
    { id: 'skills', label: 'Yetenekler', weight: 20, done: Boolean(profile.skills?.trim()), fieldName: 'skills' },
    { id: 'experience', label: 'Deneyimler / CV', weight: 20, done: Boolean(profile.cv?.trim() || profile.bio?.trim()), fieldName: 'cv' },
    { id: 'interests', label: 'İlgi alanları', weight: 20, done: Boolean(profile.interests?.trim()), fieldName: 'interests' },
  ]
  const profilePercent = Math.round(
    profileCompletion.reduce((sum, c) => (c.done ? sum + c.weight : sum), 0),
  )
  const [reviewTarget, setReviewTarget] = useState<{ appointmentId: string; alumniId: string; alumniName: string } | null>(null)
  const [alumniRatings, setAlumniRatings] = useState<Record<string, { avg: number; count: number }>>({})
  type LocalReview = { id: string; alumniId: string; rating: number; comment: string; author: string; createdAt: string }
  const [localReviews, setLocalReviews] = useState<LocalReview[]>(() => {
    try { return JSON.parse(localStorage.getItem('kk_reviews') || '[]') } catch { return [] }
  })
  useEffect(() => {
    try { localStorage.setItem('kk_reviews', JSON.stringify(localReviews)) } catch {}
  }, [localReviews])
  useEffect(() => {
    fetchAlumniDirectory().then((rows) => {
      const next: Record<string, { avg: number; count: number }> = {}
      for (const r of rows) next[r.profile_id] = { avg: Number(r.avg_rating) || 0, count: Number(r.review_count) || 0 }
      setAlumniRatings(next)
    }).catch(() => {})
  }, [reviewTarget])

  const alumni = [
    ...people.map((p) => p.id !== 'elif' ? { ...p, interests: '' } : { ...p, name: profiles.Mezun.name, department: profiles.Mezun.department, bio: profiles.Mezun.bio, company: profiles.Mezun.company ?? p.company, title: profiles.Mezun.profession ?? p.title, city: profiles.Mezun.city ?? p.city, year: profiles.Mezun.gradYear ?? p.year, skills: profiles.Mezun.skills ? [...new Set(profiles.Mezun.skills.split(',').map((s) => s.trim()).filter(Boolean))] : p.skills, interests: profiles.Mezun.interests ?? '', mentor: profiles.Mezun.availability.length > 0 }),
    ...accounts.filter((a) => a.role === 'Mezun').map(({ id, profile: p }) => ({ id, name: p.name, department: p.department, bio: p.bio, company: p.company || 'Şirket belirtilmedi', title: p.profession || 'Meslek belirtilmedi', city: p.city || 'Diğer', year: p.gradYear, skills: [...new Set((p.skills ?? '').split(',').map((s) => s.trim()).filter(Boolean))], interests: p.interests ?? '', industry: 'Belirtilmedi', photo: undefined, mentor: p.availability.length > 0 })),
  ]
  const mentors = alumni.filter((person) => person.mentor)
  const smartMatches = getSmartMatches(
    {
      department: profile.department,
      skills: profile.skills,
      interests: profile.interests,
      bio: profile.bio,
      cv: profile.cv,
    },
    alumni.filter((p) => !privacySettings.blockedIds.includes(p.id)),
    3,
  )
  const ownerId = (e: Entry) => e.userId ?? (e.owner === 'Örnek Kayıt' ? '' : accounts.find((a) => a.role === e.owner && a.id.startsWith('legacy-') && (e.name === a.profile.name || (e.email && emailKey(e.email) === a.email)))?.id ?? demoIds[e.owner])
  const own = entries.filter((e) => ownerId(e) === sessionId)
  const qrAttendanceCount = (() => {
    try {
      const raw = localStorage.getItem('kk_event_qr_attendance_v1')
      if (!raw) return 0
      const parsed = JSON.parse(raw) as Array<{ userId?: string }>
      return Array.isArray(parsed) ? parsed.filter((r) => r.userId === sessionId).length : 0
    } catch {
      return 0
    }
  })()
  const mentorId = role === 'Mezun' ? account?.id ?? 'elif' : ''
  const incoming = entries.filter((e) => e.kind === 'mentoring' && e.target === mentorId)
  const person = alumni.find((p) => p.id === panel?.id)
  const getProfileBadges = (targetId: string): EarnedBadgeItem[] => {
    const list: EarnedBadgeItem[] = []
    if (targetId === sessionId) {
      const ownEvents = own.filter((e) => e.kind === 'registration').length
      const ownCoffee = own.filter((e) => e.kind === 'mentoring').length
      const ownApps = own.filter((e) => e.kind === 'application').length
      if (ownEvents > 0 || qrAttendanceCount > 0) list.push({ id: 'ev', label: 'Etkinlik Katılımcısı' })
      if (qrAttendanceCount > 0) list.push({ id: 'qr', label: 'QR Check-in' })
      if (ownCoffee > 0) list.push({ id: 'cf', label: 'Kahve Molası' })
      if (ownApps > 0) list.push({ id: 'ap', label: 'İlk Başvuru' })
      if (profilePercent >= 80) list.push({ id: 'pr', label: 'Tam Profil' })
    }
    if (getAlumniVerificationStatus(verificationRequests, targetId) === 'verified') {
      list.push({ id: 'ver', label: 'Doğrulanmış Mezun' })
    }
    return list
  }
  const job = jobs.find((j) => j.id === panel?.id)
  const event = events.find((e) => e.id === panel?.id)
  const existing = (kind: RecordKind, id: string) => own.find((e) => e.kind === kind && e.target === id)
  const announce = (message: string, error = false) => {
    if (!error && !a11y.screenReaderHints) return
    setToast(message)
    setToastError(error)
  }
  const handleAddImpactPreGoal = (input: {
    mentorName: string
    category: ImpactGoalCategory
    preGoal: string
    preConfidence: GoalConfidenceLevel
  }) => {
    const today = new Date().toISOString().slice(0, 10)
    const nextRecord: MentoringImpactRecord = {
      id: `imp-${Date.now()}`,
      studentId: sessionId,
      studentName: profile.name,
      mentorName: input.mentorName,
      category: input.category,
      preGoal: input.preGoal,
      preConfidence: input.preConfidence,
      actionCompleted: false,
      createdAt: today,
      updatedAt: today,
    }
    setImpactRecords((prev) => [nextRecord, ...prev])
    announce('Görüşme öncesi hedefin etki analizine eklendi.')
  }
  const handleUpdateImpactPostGoal = (
    id: string,
    input: {
      postGoal: string
      postConfidence: GoalConfidenceLevel
      actionCompleted: boolean
      takeawayNote: string
    },
  ) => {
    const today = new Date().toISOString().slice(0, 10)
    setImpactRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              postGoal: input.postGoal,
              postConfidence: input.postConfidence,
              clarityGain: input.postConfidence - rec.preConfidence,
              actionCompleted: input.actionCompleted,
              takeawayNote: input.takeawayNote || undefined,
              updatedAt: today,
            }
          : rec,
      ),
    )
    announce('Görüşme sonrası hedef ve katkı puanı güncellendi.')
  }
  const handleCreateFairBooth = (input: {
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
  }) => {
    const booth: FairBooth = {
      id: `booth-${Date.now()}`,
      ...input,
      ownerId: sessionId,
      isActive: true,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setFairBooths((prev) => [booth, ...prev])
    logAudit({
      category: 'fair',
      action: 'Dijital fuar standı açıldı',
      targetType: 'fair_booth',
      targetId: booth.id,
      targetLabel: input.companyName,
      details: `${input.sector} · ${input.city}`,
    })
    announce(`${input.companyName} dijital standı fuarda açıldı.`)
  }
  const handleToggleFairBoothStatus = (boothId: string) => {
    const target = fairBooths.find((b) => b.id === boothId)
    setFairBooths((prev) =>
      prev.map((b) => (b.id === boothId ? { ...b, isActive: !b.isActive } : b)),
    )
    logAudit({
      category: 'fair',
      action: 'Dijital fuar standı durumu değiştirildi',
      targetType: 'fair_booth',
      targetId: boothId,
      targetLabel: target?.companyName,
      details: target ? (target.isActive ? 'Pasif yapıldı' : 'Aktif yapıldı') : undefined,
    })
    announce('Dijital stant durumu güncellendi.')
  }
  const handleRequestFairMeeting = (input: {
    boothId: string
    preferredSlot: string
    topic: string
  }) => {
    const booth = fairBooths.find((b) => b.id === input.boothId)
    if (!booth) return
    const reqItem: FairMeetingRequest = {
      id: `freq-${Date.now()}`,
      boothId: booth.id,
      companyName: booth.companyName,
      representativeName: booth.representativeName,
      studentId: sessionId,
      studentName: profile.name,
      studentDepartment: profile.department,
      preferredSlot: input.preferredSlot,
      topic: input.topic,
      status: 'Beklemede',
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setFairRequests((prev) => [reqItem, ...prev])
    logAudit({
      category: 'fair',
      action: 'Fuar görüşme talebi gönderildi',
      targetType: 'fair_request',
      targetId: reqItem.id,
      targetLabel: booth.companyName,
      details: `${input.preferredSlot} · ${input.topic}`,
    })
    announce(`${booth.companyName} temsilcisine görüşme talebin gönderildi.`)
  }
  const handleDecideFairRequest = (
    requestId: string,
    decision: Exclude<FairRequestStatus, 'Beklemede'>,
  ) => {
    const reqItem = fairRequests.find((r) => r.id === requestId)
    setFairRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: decision } : r)),
    )
    logAudit({
      category: 'fair',
      action: `Fuar görüşme talebi ${decision.toLowerCase()}`,
      targetType: 'fair_request',
      targetId: requestId,
      targetLabel: reqItem?.companyName,
      severity: decision === 'Reddedildi' ? 'warning' : 'info',
      details: reqItem ? `${reqItem.studentName} · ${reqItem.preferredSlot}` : undefined,
    })
    announce(`Fuar görüşme talebi ${decision.toLowerCase()}.`)
  }
  const mutateSkillEndorse = (
    targetUserId: string,
    targetUserName: string,
    input: { skill: EndorsableSkill; workContext: string; note?: string },
    mode: 'toggle' | 'upsert' = 'toggle',
  ) => {
    if (role !== 'Mezun' && role !== 'Üniversite Yöneticisi') {
      announce('Yetkinlik onayı yalnızca mezun veya yönetici rolüyle verilebilir.', true)
      return
    }
    if (sessionId === targetUserId) {
      announce('Kendi yetkinliğini onaylayamazsın.', true)
      return
    }
    setSkillEndorsements((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.targetUserId === targetUserId &&
          item.endorserId === sessionId &&
          item.skill === input.skill,
      )
      if (idx !== -1 && mode === 'toggle') {
        announce(`${targetUserName} için ${input.skill} onayı kaldırıldı.`)
        return prev.filter((_, i) => i !== idx)
      }
      const next: SkillEndorsement = {
        id: idx !== -1 ? prev[idx].id : `end-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        targetUserId,
        targetUserName,
        skill: input.skill,
        endorserId: sessionId,
        endorserName: profile.name,
        endorserRole: role,
        endorserCompany: profile.company,
        workContext: input.workContext,
        note: input.note,
        createdAt: new Date().toLocaleDateString('tr-TR'),
      }
      announce(
        idx !== -1
          ? `${targetUserName} için ${input.skill} onay notu güncellendi.`
          : `${targetUserName} için ${input.skill} yetkinliği onaylandı.`,
      )
      if (idx !== -1) return prev.map((item, i) => (i === idx ? next : item))
      return [next, ...prev]
    })
  }
  const handleToggleSkillEndorse = (
    targetUserId: string,
    targetUserName: string,
    input: { skill: EndorsableSkill; workContext: string; note?: string },
  ) => mutateSkillEndorse(targetUserId, targetUserName, input, 'toggle')
  const handleUpsertSkillEndorse = (
    targetUserId: string,
    targetUserName: string,
    input: { skill: EndorsableSkill; workContext: string; note?: string },
  ) => mutateSkillEndorse(targetUserId, targetUserName, input, 'upsert')
  const handleCreateProject = (input: {
    title: string
    category: ProjectCategory
    summary: string
    techStack: string[]
    duration: string
    roles: { role: ProjectRoleType; needed: number }[]
  }) => {
    const newProject: ProjectPosting = {
      id: `prj-${Date.now()}`,
      ownerId: sessionId,
      ownerName: profile.name,
      ownerDepartment: profile.department,
      title: input.title,
      category: input.category,
      summary: input.summary,
      techStack: input.techStack,
      duration: input.duration,
      status: 'Açık',
      createdAt: new Date().toISOString().slice(0, 10),
      roles: input.roles.map((r, idx) => ({
        id: `slot-${Date.now()}-${idx}`,
        role: r.role,
        needed: r.needed,
        filled: 0,
      })),
      applications: [],
    }
    setProjects((prev) => [newProject, ...prev])
    logAudit({
      category: 'project',
      action: 'Proje ilanı yayınlandı',
      targetType: 'project',
      targetId: newProject.id,
      targetLabel: input.title,
      details: `${input.category} · ${input.duration}`,
    })
    announce('Proje ilanı yayınlandı.')
  }
  const handleApplyProjectRole = (projectId: string, roleSlotId: string, noteText: string) => {
    const targetProject = projects.find((p) => p.id === projectId)
    const slot = targetProject?.roles.find((r) => r.id === roleSlotId)
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p
        const currentSlot = p.roles.find((r) => r.id === roleSlotId)
        if (!currentSlot) return p
        const already = p.applications.some(
          (a) => a.applicantId === sessionId && a.roleSlotId === roleSlotId,
        )
        if (already) return p
        return {
          ...p,
          applications: [
            ...p.applications,
            {
              id: `app-${Date.now()}`,
              applicantId: sessionId,
              applicantName: profile.name,
              applicantDepartment: profile.department,
              roleSlotId,
              role: currentSlot.role,
              note: noteText,
              status: 'Beklemede',
              createdAt: new Date().toLocaleDateString('tr-TR'),
            },
          ],
        }
      }),
    )
    if (targetProject && slot) {
      logAudit({
        category: 'project',
        action: 'Proje rolüne başvuru yapıldı',
        targetType: 'project',
        targetId: projectId,
        targetLabel: targetProject.title,
        details: `Rol: ${slot.role}`,
      })
    }
    announce('Ekibe katılım başvurun gönderildi.')
  }
  const handleReviewProjectApplication = (
    projectId: string,
    applicationId: string,
    decision: 'Kabul Edildi' | 'Reddedildi',
  ) => {
    const targetProject = projects.find((p) => p.id === projectId)
    const targetApp = targetProject?.applications.find((a) => a.id === applicationId)
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId || p.ownerId !== sessionId) return p
        const appItem = p.applications.find((a) => a.id === applicationId)
        if (!appItem || appItem.status !== 'Beklemede') return p

        const nextApps = p.applications.map((a) =>
          a.id === applicationId ? { ...a, status: decision } : a,
        )
        const nextRoles =
          decision === 'Kabul Edildi'
            ? p.roles.map((r) =>
                r.id === appItem.roleSlotId
                  ? { ...r, filled: Math.min(r.needed, r.filled + 1) }
                  : r,
              )
            : p.roles
        const allFilled = nextRoles.every((r) => r.filled >= r.needed)
        return {
          ...p,
          roles: nextRoles,
          applications: nextApps,
          status: allFilled ? 'Ekip Tamamlandı' : p.status,
        }
      }),
    )
    logAudit({
      category: 'project',
      action: `Proje başvurusu ${decision.toLowerCase()}`,
      targetType: 'project_application',
      targetId: applicationId,
      targetLabel: targetProject?.title,
      severity: decision === 'Reddedildi' ? 'warning' : 'info',
      details: targetApp ? `${targetApp.applicantName} · ${targetApp.role}` : undefined,
    })
    announce(decision === 'Kabul Edildi' ? 'Başvuru kabul edildi.' : 'Başvuru reddedildi.')
  }
  const submitFeedback = (input: Omit<FeedbackItem, 'id' | 'authorId' | 'authorName' | 'authorRole' | 'createdAt'>) => {
    const item: FeedbackItem = {
      id: `fb-${Date.now()}`,
      ...input,
      authorId: sessionId,
      authorName: profile.name,
      authorRole: role,
      createdAt: new Date().toLocaleDateString('tr-TR'),
    }
    setFeedbackItems((prev) => [item, ...prev])
    announce('Geri bildirimin kaydedildi. Teşekkürler!')
  }
  const currentAlumniId = role === 'Mezun' ? account?.id ?? 'elif' : ''
  const myVerificationStatus = currentAlumniId ? getAlumniVerificationStatus(verificationRequests, currentAlumniId) : 'unverified'
  const myLatestVerification = currentAlumniId ? verificationRequests.find((r) => r.alumniId === currentAlumniId) : undefined

  const submitVerificationRequest = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (role !== 'Mezun' || !currentAlumniId) return
    if (myVerificationStatus === 'pending') {
      announce('Zaten onay bekleyen bir doğrulama talebin var.', true)
      return
    }
    const trimmed = evidenceNote.trim()
    if (trimmed.length < 10) {
      announce('Lütfen en az 10 karakterlik mezuniyet/bağlantı kanıt notu gir.', true)
      return
    }
    const reqItem: VerificationRequest = {
      id: `ver-${Date.now()}`,
      alumniId: currentAlumniId,
      alumniName: profile.name,
      email: profile.email || 'mezun@kampuskopru.edu.tr',
      department: profile.department,
      gradYear: profile.gradYear,
      company: profile.company,
      evidenceNote: trimmed,
      status: 'pending',
      submittedAt: new Date().toLocaleDateString('tr-TR'),
    }
    setVerificationRequests((prev) => [reqItem, ...prev])
    setEvidenceNote('')
    logAudit({
      category: 'verification',
      action: 'Mezun doğrulama talebi gönderildi',
      targetType: 'verification_request',
      targetId: reqItem.id,
      targetLabel: profile.name,
      details: trimmed.slice(0, 120),
    })
    announce('Mezun doğrulama talebin yönetici onayına gönderildi.')
  }

  const reviewVerification = (requestId: string, decision: 'verified' | 'rejected') => {
    if (role !== 'Üniversite Yöneticisi') return
    const noteText = (reviewerNotes[requestId] ?? '').trim()
    const targetReq = verificationRequests.find((r) => r.id === requestId)
    setVerificationRequests((prev) =>
      prev.map((req) =>
        req.id === requestId
          ? {
              ...req,
              status: decision,
              reviewedAt: new Date().toLocaleDateString('tr-TR'),
              reviewerNote: noteText || (decision === 'verified' ? 'Üniversite kaydı doğrulandı.' : 'Eksik veya doğrulanamayan bilgi.'),
            }
          : req,
      ),
    )
    if (decision === 'verified' && targetReq) {
      setDigitalCards((prev) => {
        const card = buildDigitalCard({
          alumniId: targetReq.alumniId,
          fullName: targetReq.alumniName,
          email: targetReq.email,
          department: targetReq.department,
          gradYear: targetReq.gradYear,
          company: targetReq.company,
          verificationStatus: 'verified',
        })
        return { ...prev, [targetReq.alumniId]: card }
      })
    }
    logAudit({
      category: 'verification',
      action: decision === 'verified' ? 'Mezun doğrulaması onaylandı' : 'Mezun doğrulaması reddedildi',
      targetType: 'verification_request',
      targetId: requestId,
      targetLabel: targetReq?.alumniName,
      severity: decision === 'verified' ? 'info' : 'warning',
      details: noteText || undefined,
    })
    announce(decision === 'verified' ? 'Mezun doğrulaması onaylandı ve dijital kart oluşturuldu.' : 'Mezun doğrulama talebi reddedildi.')
  }
  const addSkillToProfile = (skill: string) => {
    const current = (profile.skills ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (current.some((s) => norm(s) === norm(skill))) return
    const nextSkills = [...current, skill].join(', ')
    const nextProfile = { ...profile, skills: nextSkills }
    if (account) {
      setAccounts((all) => all.map((a) => (a.id === account.id ? { ...a, profile: nextProfile } : a)))
    } else {
      setProfiles((all) => ({ ...all, [role]: nextProfile }))
    }
    announce(`"${skill}" becerisi profiline eklendi.`)
  }
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(''), 4200); return () => clearTimeout(timer) } }, [toast])
  useEffect(() => {
    const onHashChange = () => { setPage(pageFromHash(role)); setMobile(false); setPanel(null); setCvBuilderOpen(false); setRecordFilter(''); window.scrollTo({ top: 0, behavior: 'instant' }) }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [role])
  useEffect(() => {
    if (!markerJump) return
    resultsRef.current?.focus({ preventScroll: true })
    resultsRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [markerJump])
  const isPageAllowedForRole = (target: Page, currentRole: Role): boolean => {
    if (currentRole === 'Üniversite Yöneticisi') {
      return adminAllowedPages.includes(target)
    }
    if (target === 'admin') return false
    if (target === 'applications') return currentRole !== 'Mezun'
    if (currentRole === 'Mezun' && (target === 'projects' || target === 'jobs')) return false
    return true
  }
  const go = (target: Page) => {
    const safeTarget: Page = isPageAllowedForRole(target, role)
      ? target
      : role === 'Üniversite Yöneticisi'
        ? 'admin'
        : 'home'
    const hash = `#${routes[safeTarget]}`
    if (window.location.hash !== hash) window.history.pushState(null, '', hash)
    setPage(safeTarget); setMobile(false); setPanel(null); setCvBuilderOpen(false); setRecordFilter(''); window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const signIn = (next: Role, id = demoIds[next]) => {
    writeSession(id)
    setSessionId(id)
    setAuthMessage('')
    const resolvedAccount = accounts.find((a) => a.id === id)
    const actorName = resolvedAccount?.profile.name ?? defaultProfiles[next].name
    logAudit({
      category: 'auth',
      action: 'Oturum açıldı',
      targetType: 'session',
      targetId: id,
      targetLabel: actorName,
      actorId: id,
      actorName,
      actorRole: next,
    })
    go(next === 'Üniversite Yöneticisi' ? 'admin' : 'home')
    announce(`${next} oturumu açıldı.`)
  }
  const signOut = () => {
    logAudit({
      category: 'auth',
      action: 'Oturum kapatıldı',
      targetType: 'session',
      targetId: sessionId || 'anonymous',
      targetLabel: profile.name,
    })
    writeSession('')
    setSessionId('')
    setAuthMessage('Oturumun kapatıldı.')
    setPanel(null)
    setCvBuilderOpen(false)
    setMobile(false)
    setToast('')
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const openAccount = () => {
    setChooseRole(role)
    setCreate(false)
    setStaffAuthEmail(role === 'Üniversite Yöneticisi' ? 'yonetici@kampuskopru.edu.tr' : role === 'Mezun' ? 'mezun@kampuskopru.edu.tr' : '')
    setStaffAuthPass('')
    setPanel({ kind: 'account' })
    setMobile(false)
  }
  const booking = (id: string) => { setDay(0); setTime(''); setNote(''); setPanel({ kind: 'booking', id }) }
  const saveEntry = (kind: RecordKind, id: string, status: string, extra?: Partial<Pick<Entry, 'note' | 'date' | 'name' | 'email' | 'minutes'>>) => {
    if (!authenticated) return false
    const matches = (e: Entry) => ownerId(e) === sessionId && e.kind === kind && e.target === id
    const canSave = (all: Entry[]) => !all.some((e) => (matches(e) && !(kind === 'mentoring' && e.status === 'Reddedildi')) || (kind === 'mentoring' && e.kind === kind && e.target === id && e.date === extra?.date && e.status !== 'Reddedildi'))
    if (!canSave(entries)) { announce('Bu işlem için zaten bir kayıt var veya seçilen saat dolu.', true); return false }
    const key = `${sessionId}-${kind}-${id}`
    setEntries((all) => canSave(all) ? [...all.filter((e) => !matches(e)), { key, target: id, kind, owner: role, userId: sessionId, name: profile.name, status, ...extra }] : all)
    const targetLabel =
      kind === 'mentoring'
        ? alumni.find((p) => p.id === id)?.name
        : kind === 'application'
          ? jobs.find((j) => j.id === id)?.title
          : events.find((ev) => ev.id === id)?.title
    const category: AuditCategory =
      kind === 'mentoring' ? 'mentoring' : kind === 'application' ? 'application' : 'event'
    const action =
      kind === 'mentoring'
        ? 'Kahve Molası randevusu oluşturuldu'
        : kind === 'application'
          ? 'Kariyer ilanına başvuruldu'
          : 'Etkinliğe kayıt olundu'
    logAudit({
      category,
      action,
      targetType: kind,
      targetId: id,
      targetLabel,
      details: extra?.date ? `${status} · ${extra.date}` : status,
    })
    return true
  }
  const updateEntry = (entry: Entry, status: string) => {
    const isOwn = ownerId(entry) === sessionId; if (role !== 'Üniversite Yöneticisi' && !incoming.includes(entry) && !(isOwn && status === 'Tamamlandı')) return
    setEntries((all) => all.map((item) => item.key === entry.key ? { ...item, status } : item))
    const category: AuditCategory =
      entry.kind === 'mentoring' ? 'mentoring' : entry.kind === 'application' ? 'application' : 'event'
    logAudit({
      category,
      action: `Kayıt durumu güncellendi: ${status}`,
      targetType: entry.kind,
      targetId: entry.target,
      targetLabel: titleOf(entry),
      severity: status === 'Reddedildi' ? 'warning' : 'info',
      details: `Kayıt sahibi: ${entry.name}`,
    })
    announce(`Kayıt güncellendi: ${status}.`)
  }
  const removeEntry = (entry: Entry, message: string) => {
    if (ownerId(entry) !== sessionId) return
    setEntries((all) => all.filter((item) => item.key !== entry.key))
    const category: AuditCategory =
      entry.kind === 'mentoring' ? 'mentoring' : entry.kind === 'application' ? 'application' : 'event'
    logAudit({
      category,
      action: 'Kayıt iptal edildi',
      targetType: entry.kind,
      targetId: entry.target,
      targetLabel: titleOf(entry),
      severity: 'warning',
    })
    announce(message)
  }
  const titleOf = (e: Entry) => e.kind === 'mentoring' ? alumni.find((p) => p.id === e.target)?.name : e.kind === 'application' ? jobs.find((j) => j.id === e.target)?.title : events.find((item) => item.id === e.target)?.title
  const kindText: Record<RecordKind, string> = { mentoring: 'Mentorluk', application: 'Başvuru', registration: 'Etkinlik' }
  const normalizeAppStatus = (status: string): ApplicationStatus => {
    if (status === 'Kabul Edildi' || status === 'Onaylandı') return 'Kabul Edildi'
    if (status === 'Reddedildi') return 'Reddedildi'
    if (status === 'İnceleniyor' || status === 'İncelendi') return 'İnceleniyor'
    return 'Beklemede'
  }
  const register = (item: typeof events[number]) => {
    if (existing('registration', item.id)) return
    if (saveEntry('registration', item.id, 'Kayıtlı', { date: trDate(dateAfter(item.offset), { day: 'numeric', month: 'long' }) })) announce('Etkinliğe kaydoldun.')
  }

  function records(list: Entry[], manage = false) {
    if (!list.length) return <Empty>Henüz gösterilecek kayıt yok.</Empty>
    return <div className={`${card} divide-y divide-line`}>{list.map((e) => <div key={e.key} className="flex flex-wrap items-center justify-between gap-3 p-4"><div className="min-w-0 break-words"><p className="font-extrabold">{titleOf(e)}</p><p className="mt-1 text-sm text-muted">{kindText[e.kind]}{manage && ` · ${e.name}`}{e.date && ` · ${e.date}`}</p>{manage && e.email && <p className="mt-1 text-sm text-muted">{e.email}</p>}{e.note && <p className="mt-1 text-sm text-muted">{e.note}</p>}</div><div className="flex flex-wrap items-center gap-2"><Tag color={e.status === 'Reddedildi' ? 'amber' : e.status === 'Onaylandı' || e.status === 'Kayıtlı' ? 'green' : 'blue'}>{e.status}</Tag>{manage && e.status === 'Beklemede' && <><button className={outline} onClick={() => updateEntry(e, 'Onaylandı')}>Onayla</button><button className={outline} onClick={() => updateEntry(e, 'Reddedildi')}>Reddet</button></>}{manage && e.status === 'Gönderildi' && <button className={outline} onClick={() => updateEntry(e, 'İncelendi')}>İncelendi olarak işaretle</button>}{!manage && e.status !== 'Reddedildi' && e.status !== 'İncelendi' && <button className={outline} onClick={() => removeEntry(e, 'Kaydın iptal edildi.')}>İptal et</button>}{!manage && e.kind === 'mentoring' && e.status !== 'Tamamlandı' && e.status !== 'Reddedildi' && <button className={outline} onClick={() => updateEntry(e, 'Tamamlandı')}>Tamamlandı yap</button>}{!manage && e.kind === 'mentoring' && (e.status === 'Onaylandı' || e.status === 'Tamamlandı') && <button className={solid} onClick={() => setReviewTarget({ appointmentId: e.key, alumniId: e.target, alumniName: titleOf(e) ?? 'Mezun' })}>Değerlendir</button>}</div></div>)}</div>
  }

  function personCard(p: typeof alumni[number], coffee = false) {
    const vStatus = getAlumniVerificationStatus(verificationRequests, p.id)
    const endorsedCount = skillEndorsements.filter((item) => item.targetUserId === p.id).length
    return <article key={p.id} className={`${card} flex min-w-0 flex-col items-start p-4`}>
      <div className="mb-3 flex w-full flex-wrap items-start justify-between gap-1"><Avatar name={p.name} photo={p.photo} big /><div className="flex flex-wrap items-center gap-1"><VerifiedBadge status={vStatus} />{p.mentor && <Tag color="green"><span className="size-1.5 rounded-full bg-emerald-600" />Mentor</Tag>}</div></div>
      <h3 className="font-extrabold tracking-tight">{p.name}</h3><p className="mt-0.5 text-sm font-semibold text-muted">{p.title}</p><p className="mt-0.5 text-sm font-extrabold text-brand">{p.company}</p>
      <p className="mt-3 mb-3 flex items-center gap-1 text-sm text-muted"><Icon name="map" size={15}/>{p.city}</p>{alumniRatings[p.id]?.count ? <p className="mb-1 text-xs font-extrabold text-amber-700">★ {alumniRatings[p.id].avg.toFixed(1)} ({alumniRatings[p.id].count})</p> : null}{endorsedCount > 0 ? <p className="mb-3 text-xs font-extrabold text-brand">✓ {endorsedCount} yetkinlik onayı</p> : null}
      <div className="mt-auto grid w-full gap-2"><button className={`${outline} w-full px-2`} onClick={() => setPanel({ kind: 'person', id: p.id })}>Profili Gör<Icon name="arrow" size={15}/></button>{coffee && <button className={`${solid} w-full px-2`} onClick={() => booking(p.id)}>Randevu Seç<Icon name="calendar" size={15}/></button>}</div>
    </article>
  }

  function eventRows() {
    return (
      <div className={`${card} divide-y divide-line px-3.5`}>
        {events.slice(0, 3).map((e, index) => {
          const d = dateAfter(e.offset)
          const saved = savedItems.some((x) => x.kind === 'event' && x.id === e.id)
          return (
            <div key={e.id} className="flex items-center gap-2 py-3">
              <button onClick={() => setPanel({ kind: 'event', id: e.id })} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left hover:bg-canvas">
                <span className={`grid h-12 w-11 shrink-0 content-center rounded-xl text-center ${index === 1 ? 'bg-violet-50 text-violet-800' : index === 2 ? 'bg-amber-50 text-amber-900' : 'bg-[#eaf2fc] text-brand'}`}>
                  <strong className="text-lg leading-5">{d.getDate()}</strong>
                  <span className="text-xs font-extrabold uppercase">{trDate(d, { month: 'short' })}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-sm font-extrabold">{e.title}</strong>
                  <span className="mt-0.5 block truncate text-sm text-muted">{e.place}</span>
                </span>
                <Icon name="chevron" size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleToggleSave({ id: e.id, kind: 'event', title: e.title, subtitle: e.place, meta: e.hour })}
                className={`${outline} shrink-0 px-3 ${saved ? 'border-amber-500 text-amber-900' : ''}`}
              >
                {saved ? 'Kaydedildi' : 'Kaydet'}
              </button>
            </div>
          )
        })}
      </div>
    )
  }

  const metrics: { value: number; label: string; icon: IconName; color: string; target: Page }[] =
    role === 'Mezun'
      ? [
          { value: alumni.length, label: 'Mezun Profili', icon: 'users', color: 'bg-[#e7f1ff] text-[#245b98]', target: 'alumni' },
          { value: incoming.length, label: 'Gelen Mentorluk', icon: 'coffee', color: 'bg-[#fff2e4] text-[#90541e]', target: 'coffee' },
          { value: events.length, label: 'Yaklaşan Etkinlik', icon: 'calendar', color: 'bg-[#e4f5ee] text-[#257053]', target: 'events' },
          { value: alumniGroups.length, label: 'Mezun Grubu', icon: 'sparkle', color: 'bg-[#edeaff] text-[#5a48a1]', target: 'community' },
        ]
      : [
          { value: alumni.length, label: 'Mezun Profili', icon: 'users', color: 'bg-[#e7f1ff] text-[#245b98]', target: 'alumni' },
          { value: mentors.length, label: 'Aktif Mentor', icon: 'coffee', color: 'bg-[#fff2e4] text-[#90541e]', target: 'coffee' },
          { value: jobs.length, label: 'Kariyer Fırsatı', icon: 'brief', color: 'bg-[#edeaff] text-[#5a48a1]', target: 'jobs' },
          { value: events.length, label: 'Yaklaşan Etkinlik', icon: 'calendar', color: 'bg-[#e4f5ee] text-[#257053]', target: 'events' },
        ]
  const bookingDays = [1, 2, 3, 5, 7].map(dateAfter)
  const bookingTimes = person?.id === 'elif' ? profiles.Mezun.availability : accounts.find((a) => a.id === person?.id)?.profile.availability ?? ['11:00', '14:00', '16:00']
  const currentBooking = person && existing('mentoring', person.id)
  const isOccupied = (id: string, slot: string) => entries.some((item) => item.kind === 'mentoring' && item.target === id && item.date === meetingDate(bookingDays[day], slot) && item.status !== 'Reddedildi')
  const handleProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name')).trim()
    const department = String(data.get('department')).trim()
    const email = emailKey(String(data.get('email')))
    if (!name || !department) { announce('Lütfen adını ve bölümünü yaz.', true); return }
    if ((email || account) && !validEmail(email)) { announce('Geçerli bir e-posta adresi gir.', true); return }
    if (email && accounts.some((a) => a.id !== sessionId && a.email === email)) { announce('Bu e-posta başka bir demo hesabında kullanılıyor.', true); return }
    const extras = Object.fromEntries(['phone', 'classYear', 'skills', 'interests', 'cv'].map((key) => [key, String(data.get(key) ?? '').trim()]))
    const gradYear = Number(data.get('gradYear'))
    if (String(data.get('gradYear') ?? '') && (!Number.isInteger(gradYear) || gradYear < 1950 || gradYear > new Date().getFullYear() + (role === 'Öğrenci' ? 10 : 0))) { announce('Geçerli bir mezuniyet yılı gir.', true); return }
    const next = { ...profile, ...extras, name, email, department, bio: String(data.get('bio')).trim(), gradYear: gradYear || undefined, availability: role === 'Mezun' ? data.getAll('availability').map(String) : profile.availability }
    if (account) {
      setEntries((all) => all.map((entry) => ownerId(entry) === sessionId ? { ...entry, userId: sessionId } : entry))
      setAccounts((all) => all.map((a) => a.id === account.id ? { ...a, email, profile: next } : a))
    } else setProfiles((all) => ({ ...all, [role]: next }))
    announce('Profilin güncellendi.')
  }

  const calendarItems: CalendarItem[] = [
    ...own
      .filter((e) => e.kind === 'mentoring')
      .map((e): CalendarItem => {
        const parsed = parseMeetingDate(e.date)
        return {
          id: e.key,
          dateKey: parsed.dateKey,
          timeLabel: parsed.timeLabel,
          title: `Kahve Molası · ${titleOf(e) ?? 'Mezun'}`,
          subtitle: e.note,
          status: e.status,
          kind: 'coffee',
          sourceId: e.target,
        }
      }),
    ...own
      .filter((e) => e.kind === 'registration')
      .map((e): CalendarItem => {
        const ev = events.find((item) => item.id === e.target)
        return {
          id: e.key,
          dateKey: ev ? toDateKey(dateAfter(ev.offset)) : toDateKey(new Date()),
          timeLabel: ev?.hour,
          title: ev?.title ?? titleOf(e) ?? 'Etkinlik',
          subtitle: ev?.place,
          status: e.status,
          kind: 'event',
          sourceId: e.target,
        }
      }),
    ...customMeetings.map((m): CalendarItem => ({
      id: m.id,
      dateKey: m.dateKey,
      timeLabel: m.timeLabel,
      title: m.title,
      subtitle: m.subtitle,
      kind: 'meeting',
      editable: true,
    })),
  ]

  if (!authenticated) return <AuthScreen accounts={accounts} initialMessage={authMessage} onSave={(next, registering) => setAccounts((all) => registering ? (all.some((a) => a.email === next.email) ? all : [...all, next]) : all.map((a) => a.id === next.id ? next : a))} onEnter={signIn}/>

  const navBtnClass = (active: boolean) =>
    `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-extrabold ${active ? 'bg-[#e8f1fc] text-brand' : 'text-muted hover:bg-canvas'}`

  const expectedStaffEmail =
    chooseRole === 'Üniversite Yöneticisi'
      ? 'yonetici@kampuskopru.edu.tr'
      : chooseRole === 'Mezun'
        ? 'mezun@kampuskopru.edu.tr'
        : ''

  const endorsedSkillsForProfile = Array.from(
    new Set(
      skillEndorsements
        .filter((e) => e.targetUserId === sessionId)
        .map((e) => e.skill),
    ),
  )

  const visibleNav = nav.filter((n) => {
    if (role === 'Üniversite Yöneticisi') return Boolean(n.adminOnly)
    if (n.adminOnly) return false
    if (role === 'Mezun' && n.studentOrAdminOnly) return false
    if (role !== 'Mezun' && n.alumniOnly) return false
    return true
  })

  return <div className="min-h-screen">
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-navy focus:px-4 focus:py-2.5 focus:text-sm focus:font-extrabold focus:text-white"
    >
      Ana içeriğe atla
    </a>
    {mobile && <button aria-label="Menüyü kapat" onClick={() => setMobile(false)} className="fixed inset-0 z-30 bg-navy/50 lg:hidden" />}
    <aside id="navigation" aria-label="Kenar menüsü" className={`fixed inset-y-0 left-0 z-40 w-[234px] flex-col overflow-y-auto border-r border-line bg-white px-4 pt-5 pb-4 ${mobile ? 'flex' : 'hidden'} lg:flex`}>
      <button onClick={() => go('home')} className="mb-8 rounded-xl px-1.5 py-1"><Logo/></button>
      <p className="mb-2 px-3 text-xs font-extrabold tracking-[.13em] text-muted">MENÜ</p>
      <nav aria-label="Ana gezinme" className="grid gap-1">
        {visibleNav.map((n) => (
          <button key={n.id} aria-current={page === n.id ? 'page' : undefined} onClick={() => go(n.id)} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-extrabold ${page === n.id ? 'bg-[#e8f1fc] text-[#1c5796]' : 'text-muted hover:bg-canvas hover:text-navy'}`}>
            <Icon name={n.icon} size={19}/>{n.label}
          </button>
        ))}
      </nav>

      <p className="mt-7 mb-2 px-3 text-xs font-extrabold tracking-[.13em] text-muted">HESAP</p>
      <nav aria-label="Hesap gezinmesi" className="grid gap-1">
        <button type="button" aria-current={page === 'profile' ? 'page' : undefined} onClick={() => go('profile')} className={navBtnClass(page === 'profile')}>
          <Icon name="user" size={19}/>
          <span className="flex-1 text-left">Profilim</span>
          {role === 'Öğrenci' && (
            <span className="rounded-full bg-[#e8f1fc] px-2 py-0.5 text-[11px] font-extrabold text-brand">%{profilePercent}</span>
          )}
        </button>
        {role !== 'Üniversite Yöneticisi' && (
          <button type="button" aria-current={page === 'calendar' ? 'page' : undefined} onClick={() => go('calendar')} className={navBtnClass(page === 'calendar')}><Icon name="calendar" size={19}/>Takvimim</button>
        )}
        {role === 'Öğrenci' && (
          <button type="button" aria-current={page === 'applications' ? 'page' : undefined} onClick={() => go('applications')} className={navBtnClass(page === 'applications')}><Icon name="brief" size={19}/>Başvurularım</button>
        )}
        <button type="button" aria-current={page === 'settings' ? 'page' : undefined} onClick={() => go('settings')} className={navBtnClass(page === 'settings')}><Icon name="shield" size={19}/>Ayarlar</button>
        <button type="button" aria-current={page === 'privacy' ? 'page' : undefined} onClick={() => go('privacy')} className={navBtnClass(page === 'privacy')}><Icon name="lock" size={19}/>Gizlilik ve Güvenlik</button>
        {role !== 'Üniversite Yöneticisi' && (
          <>
            <button type="button" aria-current={page === 'inbox' ? 'page' : undefined} onClick={() => go('inbox')} className={navBtnClass(page === 'inbox')}><Icon name="mail" size={19}/>Mesaj Kutum</button>
            <button type="button" aria-current={page === 'following' ? 'page' : undefined} onClick={() => go('following')} className={navBtnClass(page === 'following')}><Icon name="users" size={19}/>Takip Edilenler</button>
            <button type="button" aria-current={page === 'saved' ? 'page' : undefined} onClick={() => go('saved')} className={navBtnClass(page === 'saved')}><Icon name="bookmark" size={19}/>Kaydedilenler</button>
          </>
        )}
      </nav>

      <button type="button" onClick={signOut} className="mt-1 flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm font-extrabold text-muted hover:bg-canvas"><Icon name="logout" size={19}/>Çıkış Yap</button>
      <div className="mt-auto rounded-2xl border border-[#dce9f8] bg-[#eef5fe] p-3">
        <span className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-brand"><Icon name="sparkle" size={15}/> DEMO MODU</span>
        <p className="mt-1.5 text-sm font-semibold leading-snug text-muted">Farklı rollerle ağı keşfet.</p>
        <button onClick={openAccount} className={`${link} mt-1`}>Rolü Değiştir <Icon name="arrow" size={15}/></button>
      </div>
    </aside>

    <div className="lg:pl-[234px]">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex min-h-[68px] max-w-[1536px] items-center justify-between gap-2 px-3 sm:px-7 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 lg:hidden"><button aria-label="Menüyü aç" aria-expanded={mobile} aria-controls="navigation" onClick={() => setMobile(!mobile)} className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-canvas"><Icon name="menu"/></button><button onClick={() => go('home')} className="hidden rounded-xl min-[420px]:block"><Logo/></button><strong className="truncate text-base font-extrabold min-[420px]:hidden">KampüsKöprü</strong></div>
          <button onClick={() => { setGlobalQuery(''); setPanel({ kind: 'search' }) }} aria-label="Mezun, fırsat ve etkinlik ara" className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-canvas lg:flex lg:w-[350px] lg:justify-start lg:gap-2.5 lg:border lg:border-line lg:bg-canvas lg:px-3"><Icon name="search" size={19}/><span className="hidden text-sm font-semibold lg:block">Mezun, fırsat veya etkinlik ara...</span></button>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3"><button aria-label="Bildirimler" onClick={() => setPanel({ kind: 'notifications' })} className="relative grid size-11 place-items-center rounded-xl text-muted hover:bg-canvas"><Icon name="bell" size={20}/><span className="absolute top-2 right-2 size-2 rounded-full border border-white bg-brand" /></button><span className="hidden h-8 w-px bg-line sm:block"/><button onClick={openAccount} aria-label={`Rol ve hesap: ${profile.name}`} className="flex min-h-11 items-center gap-2.5 rounded-xl px-1.5 text-left hover:bg-canvas"><Avatar name={profile.name}/><span className="hidden sm:block"><strong className="block max-w-36 truncate text-sm font-extrabold">{profile.name}</strong><span className="block text-xs font-bold text-muted">{role}</span></span><span className="hidden sm:block"><Icon name="down" size={15}/></span></button></div>
        </div>
      </header>

      <main id="main-content" ref={mainRef} tabIndex={-1} className="mx-auto max-w-[1536px] px-4 pt-5 pb-8 sm:px-7 sm:pt-7 lg:px-8">
        {page === 'home' && <>
          <section className="relative isolate min-h-[248px] overflow-hidden rounded-[23px] bg-[linear-gradient(108deg,#142d4e_12%,#173c69_63%,#2463a6_100%)] px-5 py-7 text-white sm:px-8 sm:py-8 lg:px-9">
            <Bridge/>
            <div className="relative max-w-[650px]"><span className="inline-flex items-center gap-2 rounded-full border border-[#8cb9ee]/45 bg-[#1d4878] px-3 py-1.5 text-xs font-extrabold tracking-[.11em] text-[#e1efff]"><Icon name="sparkle" size={14}/> {role === 'Öğrenci' ? 'ÖĞRENCİ PANELİ' : role === 'Mezun' ? 'MEZUN PANELİ' : 'YÖNETİCİ PANELİ'}</span>
              <h1 className="mt-3 text-[32px] leading-[1.12] font-extrabold tracking-[-.05em] sm:text-[43px]">Merhaba, {profile.name.split(' ')[0]}!</h1>
              <p className="mt-2.5 text-base font-extrabold text-[#deedff] sm:text-lg">Geçmişin Deneyimi, Geleceğin Kariyeri.</p>
              <p className="mt-1 max-w-[440px] text-sm leading-relaxed font-medium text-[#d2e5fb]">{role === 'Öğrenci' ? 'Mezunlarla tanış, kariyer fırsatlarını keşfet ve geleceğine yön ver.' : role === 'Mezun' ? 'Deneyimini paylaş, mentorluk taleplerini yönet ve üniversitenle bağını sürdür.' : 'Kariyer ağındaki talepleri, başvuruları ve etkinlik kayıtlarını takip et.'}</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button onClick={() => go(role === 'Üniversite Yöneticisi' ? 'admin' : role === 'Mezun' ? 'profile' : 'alumni')} className={`${button} bg-white text-navy hover:bg-[#e2efff]`}>{role === 'Üniversite Yöneticisi' ? 'Yönetim paneline git' : role === 'Mezun' ? 'Profilimi Düzenle' : 'Mezun Ağını Keşfet'}<Icon name="arrow" size={17}/></button>
                <button onClick={() => go('community')} className={`${button} border border-[#8cb9ee]/50 bg-[#1d4878]/80 text-white hover:bg-[#1d4878]`}>Topluluk Akışı<Icon name="sparkle" size={16}/></button>
              </div>
            </div>
          </section>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{metrics.map((m) => <button key={m.label} onClick={() => go(m.target)} className={`${card} flex min-w-0 items-center gap-2.5 p-3 text-left transition-colors hover:border-brand/40 sm:gap-3.5 sm:p-4`}><span className={`grid size-9 shrink-0 place-items-center rounded-xl sm:size-11 ${m.color}`}><Icon name={m.icon} size={20}/></span><span className="min-w-0 flex-1"><strong className="block text-[24px] leading-none font-extrabold tracking-tight">{m.value}</strong><span className="mt-1 block text-sm leading-tight font-semibold text-muted">{m.label}</span></span><span className="hidden text-muted 2xl:block"><Icon name="chevron" size={16}/></span></button>)}</div>
          {role === 'Mezun' && <section className="mt-6"><BlockTitle title="Mentorluk Taleplerim" description="Öğrencilerden gelen Kahve Molası taleplerini yönet." action="Müsaitliğimi düzenle" onAction={() => go('profile')}/>{records(incoming, true)}</section>}
          {role === 'Öğrenci' && (
            <SmartMatchSection
              matches={smartMatches}
              profilePercent={profilePercent}
              onViewProfile={(id) => setPanel({ kind: 'person', id })}
              onBookCoffee={(id) => booking(id)}
              onEditProfile={() => go('profile')}
            />
          )}
          {role === 'Öğrenci' && (
            <section className="mt-6">
              <BadgesAchievementsPanel
                userId={sessionId}
                activity={{
                  eventCount: own.filter((e) => e.kind === 'registration').length,
                  qrAttendanceCount,
                  mentoringCount: own.filter((e) => e.kind === 'mentoring').length,
                  completedMentoringCount: own.filter(
                    (e) => e.kind === 'mentoring' && e.status === 'Tamamlandı',
                  ).length,
                  applicationCount: own.filter((e) => e.kind === 'application').length,
                  profilePercent,
                }}
                onAnnounce={(msg, error) => announce(msg, error)}
              />
            </section>
          )}
          {role === 'Öğrenci' && (
            <CareerRoadmapPanel
              studentSkills={profile.skills}
              studentCv={profile.cv}
              studentBio={profile.bio}
              onAddSkillToProfile={addSkillToProfile}
              onGoCoffee={() => go('coffee')}
              onGoJobs={() => go('jobs')}
              onAnnounce={(msg) => announce(msg)}
            />
          )}
          {role === 'Öğrenci' && (
            <div className="mt-6">
              <CompetencyAnalysisPanel
                skills={profile.skills}
                interests={profile.interests}
                bio={profile.bio}
                cv={profile.cv}
                department={profile.department}
                onAddSkill={addSkillToProfile}
                onGoCoffee={() => go('coffee')}
                onGoJobs={() => go('jobs')}
              />
            </div>
          )}
          {role === 'Öğrenci' && (
            <div className="mt-6">
              <InterviewSimulationPanel
                studentDepartment={profile.department}
                studentSkills={profile.skills}
                onAnnounce={(msg, error) => announce(msg, error)}
              />
            </div>
          )}
          <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,2.12fr)_minmax(0,1fr)]">
            <section><BlockTitle title="Önerilen Mezunlar" description="Deneyimleriyle sana yol gösterecek mezunlarla tanış." action="Tümünü Gör" onAction={() => go('alumni')}/><div className="grid gap-3 min-[520px]:grid-cols-3">{alumni.slice(0, 3).map((p) => personCard(p))}</div></section>
            <section><BlockTitle title="Yaklaşan Etkinlikler" description="Takvimine yeni bir buluşma ekle." action="Tümü" onAction={() => go('events')}/>{eventRows()}</section>
            {role !== 'Mezun' && (
              <section><BlockTitle title="Kariyer Fırsatları" description="Kariyerine ilk adımı atabileceğin ilanlar." action="Tümünü Gör" onAction={() => go('jobs')}/><div className={`${card} divide-y divide-line px-4`}>{jobs.slice(0, 2).map((j) => {
                const saved = savedItems.some((x) => x.kind === 'job' && x.id === j.id)
                return (
                  <div key={j.id} className="flex items-center gap-2 py-2">
                    <button onClick={() => setPanel({ kind: 'job', id: j.id })} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-lg text-left hover:bg-canvas">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#eaf2fc] text-brand"><Icon name="brief" size={19}/></span>
                      <span className="min-w-0 flex-1"><strong className="block truncate text-sm font-extrabold">{j.title}</strong><span className="text-sm text-muted">{j.company} · {j.city}</span></span>
                      <Tag>{j.type}</Tag>
                      <Icon name="chevron" size={16}/>
                    </button>
                    <button type="button" onClick={() => handleToggleSave({ id: j.id, kind: 'job', title: j.title, subtitle: j.company, meta: j.city })} className={`${outline} shrink-0 px-3 ${saved ? 'border-amber-500 text-amber-900' : ''}`}>{saved ? 'Kaydedildi' : 'Kaydet'}</button>
                  </div>
                )
              })}</div></section>
            )}
            <section><BlockTitle title="Kahve Molası" description={role === 'Mezun' ? 'Mezun arkadaşlarınla kısa görüşmeler planla.' : 'Kısa bir görüşme, yeni bir bakış açısı.'}/><div className={`${card} bg-[#fff9f0] p-4`}><span className="mb-2 grid size-10 place-items-center rounded-xl bg-amber-100 text-amber-900"><Icon name="coffee"/></span><p className="text-sm font-semibold text-muted">{role === 'Mezun' ? 'Mentorluk saatlerini güncelle ve mezun ağıyla bağlantı kur.' : 'Bir mezunla 15–20 dakikalık görüşme planla; özgeçmişini, mülakatını veya kariyer hedeflerini konuş.'}</p><button className={`${link} mt-2`} onClick={() => go(role === 'Mezun' ? 'profile' : 'coffee')}>{role === 'Mezun' ? 'Müsaitliğimi Düzenle' : 'Mentor Bul'} <Icon name="arrow" size={16}/></button></div></section>
          </div>
          {role !== 'Mezun' && (
            <div className="mt-6">
              <ReferralEndorsementsPanel
                role={role}
                currentUserId={sessionId}
                currentUserName={profile.name}
                currentUserCompany={profile.company}
                defaultStudentName={role === 'Öğrenci' ? profile.name : 'Ayşe Yıldız'}
                defaultStudentDepartment={role === 'Öğrenci' ? profile.department : 'Bilgisayar Mühendisliği'}
                onAnnounce={(msg, error) => announce(msg, error)}
              />
            </div>
          )}
        </>}

        {page === 'alumni' && (() => {
          const companyOptions = [...new Set(alumni.map((p) => p.company).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr-TR'))
          const departmentOptions = [...new Set(alumni.map((p) => p.department).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr-TR'))
          const skillOptions = [...new Set(alumni.flatMap((p) => p.skills).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr-TR'))
          const industryOptions = [...new Set(alumni.map((p) => p.industry).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr-TR'))
          const q = norm(alumniQuery.trim())

          const filtered = alumni.filter((p) => {
            const notBlocked = !privacySettings.blockedIds.includes(p.id)
            const matchQuery = !q || norm(`${p.name} ${p.title} ${p.company} ${p.city} ${p.department} ${p.industry} ${p.skills.join(' ')}`).includes(q)
            const matchCity = !city || p.city === city
            const matchIndustry = !industry || p.industry === industry
            const matchCompany = !companyFilter || p.company === companyFilter
            const matchDepartment = !departmentFilter || p.department === departmentFilter
            const matchSkill = !skillFilter || p.skills.some((s) => norm(s) === norm(skillFilter))
            return notBlocked && matchQuery && matchCity && matchIndustry && matchCompany && matchDepartment && matchSkill
          })

          const resetAll = () => {
            setAlumniQuery('')
            setCity('')
            setIndustry('')
            setCompanyFilter('')
            setDepartmentFilter('')
            setSkillFilter('')
            resultsRef.current?.focus({ preventScroll: true })
          }

          const hasAnyFilter = Boolean(q || city || industry || companyFilter || departmentFilter || skillFilter)

          return (
            <>
              <PageTitle title="Mezun Ağı" description="Marmara Bölgesi’ndeki mezunları şehir, sektör, şirket, bölüm ve yeteneklerine göre keşfet." icon="users"/>
              <section className={`${card} mb-6 p-4 sm:p-5`}>
                <BlockTitle title="Marmara Mezun Haritası & Gelişmiş Arama" description="Haritadan şehir seçebilir veya aşağıdaki filtreleri birlikte kullanabilirsin."/>
                <MarmaraMap city={city} onCity={(selected) => { setCity(selected); setMarkerJump((count) => count + 1) }}/>
                <AlumniAdvancedSearch
                  values={{
                    query: alumniQuery,
                    city,
                    industry,
                    company: companyFilter,
                    department: departmentFilter,
                    skill: skillFilter,
                  }}
                  options={{
                    cities,
                    industries: industryOptions,
                    companies: companyOptions,
                    departments: departmentOptions,
                    skills: skillOptions,
                  }}
                  resultCount={filtered.length}
                  onChange={(next) => {
                    if (next.query !== undefined) setAlumniQuery(next.query)
                    if (next.city !== undefined) setCity(next.city)
                    if (next.industry !== undefined) setIndustry(next.industry)
                    if (next.company !== undefined) setCompanyFilter(next.company)
                    if (next.department !== undefined) setDepartmentFilter(next.department)
                    if (next.skill !== undefined) setSkillFilter(next.skill)
                  }}
                  onReset={resetAll}
                />
              </section>

              <section aria-labelledby="alumni-results">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
                  <h2 id="alumni-results" tabIndex={-1} ref={resultsRef} className="scroll-mt-20 text-xl font-extrabold tracking-[-.035em]">
                    {city ? `${city} · ` : ''}{filtered.length} mezun
                  </h2>
                  {hasAnyFilter && (
                    <button className={link} onClick={resetAll}>
                      Filtreleri Temizle<Icon name="arrow" size={16}/>
                    </button>
                  )}
                </div>
                {filtered.length ? (
                  <div className="grid gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3">
                    {filtered.map((p) => personCard(p))}
                  </div>
                ) : (
                  <Empty>Bu filtrelerle eşleşen mezun bulunamadı.</Empty>
                )}
              </section>

              {role !== 'Mezun' && (
                <section className="mt-6">
                  <ReferralEndorsementsPanel
                    role={role}
                    mode={role === 'Öğrenci' ? 'notes-only' : 'full'}
                    currentUserId={sessionId}
                    currentUserName={profile.name}
                    currentUserCompany={profile.company}
                    defaultStudentName={role === 'Öğrenci' ? profile.name : 'Ayşe Yıldız'}
                    defaultStudentDepartment={role === 'Öğrenci' ? profile.department : 'Bilgisayar Mühendisliği'}
                    onAnnounce={(msg, error) => announce(msg, error)}
                  />
                </section>
              )}
            </>
          )
        })()}

        {page === 'projects' && role !== 'Mezun' && (
          <>
            <PageTitle
              title="Projeler"
              description="Öğrenci projeleri aç, yazılımcı, tasarımcı veya iş analisti ara."
              icon="layers"
            />
            <ProjectBoardPanel
              projects={projects}
              currentUserId={sessionId}
              currentUserName={profile.name}
              currentUserDepartment={profile.department}
              canCreate={role === 'Öğrenci'}
              onCreateProject={handleCreateProject}
              onApplyRole={handleApplyProjectRole}
              onReviewApplication={handleReviewProjectApplication}
            />
            <section className="mt-6">
              <SkillEndorsementsPanel
                targetUserId={demoIds.Öğrenci}
                targetUserName={profiles.Öğrenci.name}
                currentUserId={sessionId}
                currentUserName={profile.name}
                currentUserRole={role}
                currentUserCompany={profile.company}
                endorsements={skillEndorsements}
                onToggleEndorse={(input) =>
                  handleToggleSkillEndorse(demoIds.Öğrenci, profiles.Öğrenci.name, input)
                }
                onUpsertEndorse={(input) =>
                  handleUpsertSkillEndorse(demoIds.Öğrenci, profiles.Öğrenci.name, input)
                }
              />
            </section>
          </>
        )}

        {page === 'coffee' && <>
          <PageTitle title="Kahve Molası" description="Bir mezunla 15–20 dakikalık çevrim içi kariyer görüşmesi planla." icon="coffee"/>
          <div className={`${card} mb-6 p-4 sm:p-5`}><BlockTitle title="Görüşme hazırlığı" description="Randevu alırken notuna ekleyebileceğin örnek sorular."/><div className="grid gap-3 sm:grid-cols-3">{templates.map((t) => <details key={t.title} className="rounded-xl border border-line bg-canvas px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-extrabold">{t.title}</summary><p className="mb-3 text-sm leading-relaxed text-muted">{t.text}</p></details>)}</div></div>
          <BlockTitle title="Görüşmeye Açık Mentorlar" description="Bir mentor seç, takvimden uygun gün ve saati belirle."/><div className="grid gap-4 min-[520px]:grid-cols-2 xl:grid-cols-3">{mentors.map((p) => personCard(p, true))}</div>
          <section className="mt-6"><BlockTitle title="Randevu Taleplerim"/>{records(own.filter((e) => e.kind === 'mentoring'))}</section>
          <section className="mt-6">
            <MentoringProgressPanel
              sessions={own
                .filter((e) => e.kind === 'mentoring')
                .map((e) => ({
                  key: e.key,
                  mentorName: titleOf(e) ?? 'Mezun',
                  date: e.date,
                  status: e.status,
                  note: e.note,
                }))}
              mentorNames={mentors.map((m) => m.name)}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
          <section className="mt-6">
            <MentoringImpactPanel
              role={role}
              currentUserId={sessionId}
              currentUserName={profile.name}
              mentorOptions={mentors.map((m) => m.name)}
              records={impactRecords}
              onAddPreGoal={handleAddImpactPreGoal}
              onUpdatePostGoal={handleUpdateImpactPostGoal}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
        </>}

        {page === 'jobs' && role !== 'Mezun' && <>
          <PageTitle title="Kariyer Fırsatları" description="Staj, iş ve vaka çalışması ilanlarına göz at ve başvur." icon="brief"/>
          <JobTabs value={jobType} onChange={setJobType}/>
          <section role="tabpanel" id="job-results" aria-labelledby={`job-tab-${jobTabs.findIndex((tab) => tab.id === jobType)}`} tabIndex={0} className="rounded-xl">
            <div className={`${card} mb-5 grid gap-3 p-4 md:grid-cols-[2fr_1fr]`}><Field label="İlan ara"><input className={field} type="search" value={jobQuery} onChange={(e) => setJobQuery(e.target.value)} placeholder="Pozisyon veya şirket adı"/></Field><Field label="Şehir"><select className={field} value={jobCity} onChange={(e) => setJobCity(e.target.value)}><option value="">Tüm şehirler</option>{cities.map((c) => <option key={c}>{c}</option>)}</select></Field></div>
            {(() => {
              const filtered = jobs.filter((j) => norm(`${j.title} ${j.company}`).includes(norm(jobQuery.trim())) && (!jobType || jobType === j.type) && (!jobCity || jobCity === j.city))
              return <><BlockTitle title={`${filtered.length} ilan`} action={jobQuery || jobCity ? 'Filtreleri Temizle' : undefined} onAction={() => { setJobQuery(''); setJobCity('') }}/>{filtered.length ? <div className="grid gap-4 sm:grid-cols-2">{filtered.map((j) => {
                const saved = savedItems.some((x) => x.kind === 'job' && x.id === j.id)
                return <article key={j.id} className={`${card} flex flex-col items-start p-5`}><div className="mb-3 flex w-full items-center justify-between gap-2"><span className="grid size-11 place-items-center rounded-xl bg-[#eaf2fc] text-brand"><Icon name="building"/></span><Tag>{j.type}</Tag></div><h2 className="font-extrabold">{j.title}</h2><p className="mt-1 text-sm font-semibold text-muted">{j.company} · {j.city}</p><p className="mt-3 mb-4 text-sm text-muted">{j.text}</p><div className="mt-auto flex flex-wrap gap-2"><button className={outline} onClick={() => setPanel({ kind: 'job', id: j.id })}>İlanı İncele<Icon name="arrow" size={16}/></button><button type="button" onClick={() => handleToggleSave({ id: j.id, kind: 'job', title: j.title, subtitle: j.company, meta: j.city })} className={`${outline} ${saved ? 'border-amber-500 text-amber-900' : ''}`}>{saved ? 'Kaydedildi' : 'Kaydet'}</button></div></article>
              })}</div> : <Empty>Aramana uygun ilan bulunamadı.</Empty>}</>
            })()}
          </section>
          <section className="mt-6"><BlockTitle title="Başvurularım"/>{records(own.filter((e) => e.kind === 'application'))}</section>
          <section className="mt-6">
            <IndustryCooperationPanel
              postings={coopPostings}
              applications={coopApplications}
              currentUserId={sessionId}
              currentUserName={profile.name}
              currentUserDepartment={profile.department}
              canPublish={role === 'Mezun' || role === 'Üniversite Yöneticisi'}
              onCreatePosting={(input) => {
                const next: CooperationPosting = {
                  id: `coop-${Date.now()}`,
                  ...input,
                  status: 'Açık',
                  createdAt: new Date().toISOString().slice(0, 10),
                  createdById: sessionId,
                  createdByName: profile.name,
                  applicantIds: [],
                }
                setCoopPostings((prev) => [next, ...prev])
                announce('Üniversite–sektör iş birliği ilanı yayınlandı.')
              }}
              onApplyPosting={(postingId, pitchText) => {
                const appRecord: CooperationApplication = {
                  id: `coop-app-${Date.now()}`,
                  postingId,
                  applicantId: sessionId,
                  applicantName: profile.name,
                  applicantDepartment: profile.department,
                  pitch: pitchText,
                  createdAt: new Date().toLocaleDateString('tr-TR'),
                  status: 'Gönderildi',
                }
                setCoopApplications((prev) => [appRecord, ...prev])
                setCoopPostings((prev) =>
                  prev.map((p) => (p.id === postingId ? { ...p, applicantIds: [...new Set([...p.applicantIds, sessionId])] } : p)),
                )
                announce('İş birliği çağrısına başvurun gönderildi.')
              }}
              onToggleStatus={(postingId) => {
                setCoopPostings((prev) =>
                  prev.map((p) => (p.id === postingId ? { ...p, status: p.status === 'Açık' ? 'Başvurular Kapandı' : 'Açık' } : p)),
                )
                announce('İlan durumu güncellendi.')
              }}
            />
          </section>
        </>}

        {page === 'events' && <>
          <PageTitle title="Etkinlikler" description="Şirket gezileri, konferanslar ve mezun buluşmalarıyla ağını genişlet." icon="calendar"/>
          <div className="grid gap-4 sm:grid-cols-2">{events.map((e) => {
            const registered = existing('registration', e.id)
            const saved = savedItems.some((x) => x.kind === 'event' && x.id === e.id)
            return <article key={e.id} className={`${card} flex flex-col items-start p-5`}><div className="mb-3 flex w-full flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-2 rounded-lg bg-[#eaf2fc] px-3 py-2 text-sm font-extrabold text-brand"><Icon name="calendar" size={16}/>{trDate(dateAfter(e.offset), { day: 'numeric', month: 'long' })} · {e.hour}</span><Tag color={registered ? 'green' : 'purple'}>{registered ? 'Kayıtlı' : e.type}</Tag></div><h2 className="font-extrabold">{e.title}</h2><p className="mt-1 flex items-center gap-1 text-sm text-muted"><Icon name="map" size={16}/>{e.place}</p><p className="mt-3 mb-4 text-sm text-muted">{e.text}</p><div className="mt-auto flex flex-wrap gap-2"><button className={outline} onClick={() => setPanel({ kind: 'event', id: e.id })}>Etkinliği İncele<Icon name="arrow" size={16}/></button>{!registered && <button className={solid} onClick={() => register(e)}>Kaydol</button>}<button type="button" onClick={() => handleToggleSave({ id: e.id, kind: 'event', title: e.title, subtitle: e.place, meta: e.hour })} className={`${outline} ${saved ? 'border-amber-500 text-amber-900' : ''}`}>{saved ? 'Kaydedildi' : 'Kaydet'}</button></div></article>
          })}</div>
          <section className="mt-6"><BlockTitle title="Etkinlik Kayıtlarım"/>{records(own.filter((e) => e.kind === 'registration'))}</section>
          <section className="mt-6">
            <EventQrCheckInPanel
              role={role}
              currentUserId={sessionId}
              currentUserName={profile.name}
              events={events.map((ev) => ({
                id: ev.id,
                title: ev.title,
                place: ev.place,
                dateLabel: trDate(dateAfter(ev.offset), { day: 'numeric', month: 'long' }),
                hour: ev.hour,
              }))}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
          <section className="mt-6">
            <AlumniGroupsPanel
              groups={alumniGroups}
              meetups={alumniMeetups}
              currentUserId={sessionId}
              defaultOwnerName={profile.name}
              defaultDepartment={profile.department}
              defaultCity={profile.city}
              defaultGradYear={profile.gradYear}
              defaultClassYear={profile.classYear}
              canCreateGroup={role === 'Mezun' || role === 'Üniversite Yöneticisi'}
              onCreateGroup={(input) => {
                const next: AlumniGroup = {
                  id: `grp-${Date.now()}`,
                  ...input,
                  ownerId: sessionId,
                  ownerName: profile.name,
                  memberIds: [sessionId],
                  createdAt: new Date().toISOString().slice(0, 10),
                }
                setAlumniGroups((prev) => [next, ...prev])
                announce('Yeni mezun/sınıf grubu oluşturuldu.')
              }}
              onToggleJoinGroup={(groupId) => {
                setAlumniGroups((prev) =>
                  prev.map((g) => {
                    if (g.id !== groupId) return g
                    const exists = g.memberIds.includes(sessionId)
                    return {
                      ...g,
                      memberIds: exists ? g.memberIds.filter((id) => id !== sessionId) : [...g.memberIds, sessionId],
                    }
                  }),
                )
                announce('Grup üyeliğin güncellendi.')
              }}
              onCreateMeetup={(input) => {
                const next: AlumniMeetup = {
                  id: `mt-${Date.now()}`,
                  ...input,
                  organizerName: profile.name,
                  attendeeIds: [sessionId],
                }
                setAlumniMeetups((prev) => [next, ...prev])
                announce('Grup buluşması planlandı.')
              }}
              onToggleAttendMeetup={(meetupId) => {
                setAlumniMeetups((prev) =>
                  prev.map((m) => {
                    if (m.id !== meetupId) return m
                    const exists = m.attendeeIds.includes(sessionId)
                    return {
                      ...m,
                      attendeeIds: exists ? m.attendeeIds.filter((id) => id !== sessionId) : [...m.attendeeIds, sessionId],
                    }
                  }),
                )
                announce('Buluşma katılım durumun güncellendi.')
              }}
            />
          </section>
          <section className="mt-6">
            <VirtualCareerFairPanel
              role={role}
              currentUserId={sessionId}
              currentUserName={profile.name}
              currentUserDepartment={profile.department}
              defaultCompany={profile.company}
              defaultCity={profile.city}
              booths={fairBooths}
              requests={fairRequests}
              onCreateBooth={handleCreateFairBooth}
              onToggleBoothStatus={handleToggleFairBoothStatus}
              onRequestMeeting={handleRequestFairMeeting}
              onDecideRequest={handleDecideFairRequest}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
        </>}

        {page === 'community' && (
          <>
            <CommunityFeedPanel
              currentUserId={sessionId}
              currentUserName={profile.name}
              currentUserRole={role}
              currentUserMeta={
                [profile.department, profile.company, profile.city].filter(Boolean).join(' · ') || role
              }
              blockedIds={privacySettings.blockedIds}
              onOpenAuthor={(authorId) => setPanel({ kind: 'person', id: authorId })}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
            <div className="mt-6">
              <SuccessStoriesPanel
                stories={successStories}
                currentUserId={sessionId}
                defaultAuthorName={profile.name}
                defaultDepartment={profile.department}
                defaultCompany={profile.company}
                defaultCity={profile.city}
                canPublish={role === 'Mezun' || role === 'Üniversite Yöneticisi'}
                savedIds={savedItems.filter((x) => x.kind === 'alumni' && successStories.some((s) => s.id === x.id)).map((x) => x.id)}
                onCreateStory={(input) => {
                  const words = input.body.trim().split(/\s+/).length
                  const next: SuccessStory = {
                    id: `story-${Date.now()}`,
                    authorId: sessionId,
                    authorName: profile.name,
                    authorRole: profile.profession || role,
                    authorCompany: input.company,
                    authorCity: input.city,
                    department: profile.department,
                    gradYear: input.gradYear,
                    category: input.category,
                    title: input.title,
                    excerpt: input.excerpt,
                    body: input.body,
                    takeaway: input.takeaway,
                    highlights: input.highlights,
                    createdAt: new Date().toISOString().slice(0, 10),
                    readMinutes: Math.max(2, Math.round(words / 160)),
                    likedBy: [],
                  }
                  setSuccessStories((prev) => [next, ...prev])
                  announce('Başarı hikâyen yayınlandı.')
                }}
                onToggleLike={(storyId) => {
                  setSuccessStories((prev) =>
                    prev.map((s) => {
                      if (s.id !== storyId) return s
                      const exists = s.likedBy.includes(sessionId)
                      return {
                        ...s,
                        likedBy: exists ? s.likedBy.filter((id) => id !== sessionId) : [...s.likedBy, sessionId],
                      }
                    }),
                  )
                }}
                onToggleSaveStory={(story) => {
                  handleToggleSave({
                    id: story.id,
                    kind: 'alumni',
                    title: story.title,
                    subtitle: `${story.authorName} · ${story.authorCompany}`,
                    meta: story.category,
                  })
                }}
                onOpenAuthor={(authorId) => setPanel({ kind: 'person', id: authorId })}
                onBookMentor={(authorId) => booking(authorId)}
              />
            </div>
          </>
        )}

        {page === 'calendar' && (
          <CalendarPanel
            items={calendarItems}
            onAddMeeting={(input) => {
              setCustomMeetings((prev) => [...prev, { id: `mtg-${Date.now()}`, ...input }])
              announce('Görüşme takvime eklendi.')
            }}
            onDeleteMeeting={(id) => {
              setCustomMeetings((prev) => prev.filter((m) => m.id !== id))
              announce('Görüşme takvimden silindi.')
            }}
            onOpenSource={(kind, sourceId) => {
              if (kind === 'coffee') setPanel({ kind: 'person', id: sourceId })
              else if (kind === 'event') setPanel({ kind: 'event', id: sourceId })
            }}
          />
        )}

        {page === 'profile' && <>
          <PageTitle title="Profilim" description="Demo profilini ve kişisel bilgilerini düzenle." icon="user"/>
          {role === 'Öğrenci' && (
            <div className="mb-5 max-w-3xl">
              <ProfileCompletionCard
                criteria={profileCompletion}
                onFocusField={(fieldName) => {
                  const el = document.querySelector<HTMLElement>(`form [name="${fieldName}"]`)
                  el?.focus({ preventScroll: false })
                }}
              />
            </div>
          )}
          {endorsedSkillsForProfile.length > 0 && (
            <section className={`${card} mb-5 max-w-3xl p-4`}>
              <h2 className="text-sm font-extrabold text-navy">Doğrulanmış Yetkinlikler</h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {endorsedSkillsForProfile.map((sk) => (
                  <Tag key={sk} color="green"><Icon name="check" size={13} />{sk}</Tag>
                ))}
              </div>
            </section>
          )}
          {role === 'Öğrenci' && (
            <section className="mb-6 max-w-3xl">
              <BadgesAchievementsPanel
                userId={sessionId}
                activity={{
                  eventCount: own.filter((e) => e.kind === 'registration').length,
                  qrAttendanceCount,
                  mentoringCount: own.filter((e) => e.kind === 'mentoring').length,
                  completedMentoringCount: own.filter(
                    (e) => e.kind === 'mentoring' && e.status === 'Tamamlandı',
                  ).length,
                  applicationCount: own.filter((e) => e.kind === 'application').length,
                  profilePercent,
                }}
                onAnnounce={(msg, error) => announce(msg, error)}
              />
            </section>
          )}
          <form key={sessionId} onSubmit={handleProfile} noValidate className={`${card} grid max-w-3xl gap-4 p-5`}>
            <div className="flex flex-wrap items-center gap-3"><Avatar name={profile.name} big/><div><p className="font-extrabold">{profile.name}</p><div className="mt-1 flex flex-wrap gap-1.5"><Tag>{role}</Tag>{role === 'Mezun' && <VerifiedBadge status={myVerificationStatus} />}</div></div></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ad ve soyad"><input className={field} name="name" autoComplete="name" defaultValue={profile.name} required maxLength={64}/></Field>
              <Field label="E-posta"><input className={field} name="email" type="email" autoComplete="email" defaultValue={profile.email} placeholder="ad@universite.edu.tr"/></Field>
              <Field label="Telefon"><input className={field} name="phone" type="tel" autoComplete="tel" defaultValue={profile.phone} placeholder="05XX XXX XX XX" maxLength={24}/></Field>
              <Field label="Bölüm veya birim"><input className={field} name="department" defaultValue={profile.department} required maxLength={90}/></Field>
              {role !== 'Üniversite Yöneticisi' && <Field label={role === 'Öğrenci' ? 'Beklenen mezuniyet yılı' : 'Mezuniyet yılı'}><input className={field} type="number" name="gradYear" defaultValue={profile.gradYear} min={1950} max={new Date().getFullYear() + (role === 'Öğrenci' ? 10 : 0)}/></Field>}
              {role === 'Öğrenci' && <Field label="Sınıf"><select className={field} name="classYear" defaultValue={profile.classYear ?? ''}><option value="">Sınıf seç</option>{['Hazırlık', '1. Sınıf', '2. Sınıf', '3. Sınıf', '4. Sınıf', '5. Sınıf', '6. Sınıf', 'Lisansüstü'].map((year) => <option key={year}>{year}</option>)}</select></Field>}
            </div>
            <Field label="Hakkımda"><textarea className={field} name="bio" defaultValue={profile.bio} rows={3} maxLength={450}/></Field>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Beceriler"><input className={field} name="skills" defaultValue={profile.skills} placeholder="Örnek: Veri analizi, Sunum" maxLength={200}/></Field><Field label="İlgi alanları"><input className={field} name="interests" defaultValue={profile.interests} placeholder="Örnek: Otomotiv, Ürün yönetimi" maxLength={200}/></Field></div>
            <Field label="CV / Özgeçmiş bilgileri"><textarea className={field} name="cv" defaultValue={profile.cv} rows={4} maxLength={1500} placeholder="Eğitim, deneyim, projeler ve sertifikalar"/></Field>
            {role === 'Mezun' && <fieldset><legend className="text-sm font-extrabold">Mentorluk için müsait olduğum saatler</legend><div className="flex flex-wrap gap-2">{['11:00', '14:00', '16:00'].map((slot) => <label key={slot} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold"><input type="checkbox" name="availability" value={slot} defaultChecked={profile.availability.includes(slot)}/>{slot}</label>)}</div></fieldset>}
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={solid}>Değişiklikleri Kaydet</button>
              {role === 'Öğrenci' && (
                <button type="button" className={outline} onClick={() => setCvBuilderOpen(true)}>
                  CV Oluştur / PDF İndir
                </button>
              )}
              <button type="button" className={outline} onClick={openAccount}>Rolü Değiştir</button>
            </div>
          </form>

          {(() => {
            const endorseTargets = [
              { id: demoIds.Öğrenci, name: `${profiles.Öğrenci.name} (Öğrenci)` },
              ...alumni
                .filter((a) => a.id !== sessionId)
                .map((a) => ({ id: a.id, name: `${a.name} · ${a.company}` })),
            ]
            const activeTarget = endorseTargets.find((t) => t.id === endorseTargetId) ?? endorseTargets[0]
            const targetId = role === 'Öğrenci' ? sessionId : activeTarget.id
            const targetName = role === 'Öğrenci' ? profile.name : activeTarget.name

            return (
              <section className="mt-6 max-w-3xl space-y-3">
                {(role === 'Mezun' || role === 'Üniversite Yöneticisi') && endorseTargets.length > 0 && (
                  <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
                    <div>
                      <h2 className="text-sm font-extrabold text-navy">Birlikte Çalışılan Kişiyi Onayla</h2>
                      <p className="text-xs text-muted">Excel, Python, Proje Yönetimi veya İletişim yetkinliğini doğrula.</p>
                    </div>
                    <select
                      aria-label="Onaylanacak kişi"
                      value={activeTarget.id}
                      onChange={(e) => setEndorseTargetId(e.target.value)}
                      className={`${field} max-w-xs`}
                    >
                      {endorseTargets.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <SkillEndorsementsPanel
                  targetUserId={targetId}
                  targetUserName={targetName}
                  currentUserId={sessionId}
                  currentUserName={profile.name}
                  currentUserRole={role}
                  currentUserCompany={profile.company}
                  endorsements={skillEndorsements}
                  onToggleEndorse={(input) => handleToggleSkillEndorse(targetId, targetName, input)}
                  onUpsertEndorse={(input) => handleUpsertSkillEndorse(targetId, targetName, input)}
                />
              </section>
            )
          })()}

          {role === 'Mezun' && (
            <section className={`${card} mt-6 max-w-3xl p-5`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold tracking-[-.035em]">Mezun Bağlantı Doğrulaması</h2>
                  <p className="mt-1 text-sm text-muted">Üniversite mezuniyet kaydını yönetici onayına gönder; onaylanınca profilinde ve kartlarda rozet görünür.</p>
                </div>
                <VerifiedBadge status={myVerificationStatus} />
              </div>
              {myLatestVerification && (
                <div className="mb-4 rounded-xl border border-line bg-canvas p-3 text-sm">
                  <p className="font-bold text-navy">Son Talep: {myLatestVerification.submittedAt} · {myLatestVerification.status === 'verified' ? 'Onaylandı' : myLatestVerification.status === 'pending' ? 'Onay Bekliyor' : 'Reddedildi'}</p>
                  <p className="mt-1 text-muted">{myLatestVerification.evidenceNote}</p>
                  {myLatestVerification.reviewerNote && <p className="mt-1 text-xs font-semibold text-brand">Yönetici Notu: {myLatestVerification.reviewerNote}</p>}
                </div>
              )}
              <form onSubmit={submitVerificationRequest} className="grid gap-3">
                <Field label="Diploma / Öğrenci No / LinkedIn veya Kanıt Notu">
                  <textarea
                    className={field}
                    rows={3}
                    maxLength={400}
                    value={evidenceNote}
                    onChange={(e) => setEvidenceNote(e.target.value)}
                    placeholder="Örn. 2018 Endüstri Mühendisliği mezunu, diploma no veya LinkedIn profil bağlantısı"
                  />
                </Field>
                <button type="submit" className={`${solid} justify-self-start`} disabled={myVerificationStatus === 'pending'}>
                  {myVerificationStatus === 'pending' ? 'Doğrulama Talebi Beklemede' : 'Doğrulama Talebi Gönder'}
                </button>
              </form>
            </section>
          )}

          {role === 'Mezun' && (
            <div className="mt-6 max-w-3xl">
              <DigitalAlumniCardPanel
                role={role}
                currentUserId={sessionId}
                currentUserName={profile.name}
                profile={profile}
                verificationStatus={myVerificationStatus}
                registry={digitalCards}
                checkLogs={cardCheckLogs}
                onIssueCard={(cardItem) => setDigitalCards((prev) => ({ ...prev, [cardItem.alumniId]: cardItem }))}
                onRecordCheck={(log) => setCardCheckLogs((prev) => [log, ...prev])}
                onAnnounce={(msg, error) => announce(msg, error)}
              />
            </div>
          )}

          <section className="mt-6"><BlockTitle title={role === 'Mezun' ? 'Gelen Mentorluk Talepleri' : 'İşlem Geçmişim'}/>{role === 'Mezun' ? records(incoming, true) : records(own)}</section>
        </>}

        {page === 'applications' && role !== 'Mezun' && (() => {
          const myApps: ApplicationRecord[] = own
            .filter((e) => e.kind === 'application')
            .map((e) => {
              const jobItem = jobs.find((j) => j.id === e.target)
              const status = normalizeAppStatus(e.status)
              return {
                key: e.key,
                target: e.target,
                title: jobItem?.title ?? 'Kariyer İlanı',
                company: jobItem?.company ?? 'Kurum belirtilmedi',
                city: jobItem?.city,
                type: jobItem?.type,
                status,
                date: e.date,
                note: e.note,
                canCancel: status === 'Beklemede' || status === 'İnceleniyor',
              }
            })
          return (
            <ApplicationsPanel
              applications={myApps}
              onOpenJob={(jobId) => setPanel({ kind: 'job', id: jobId })}
              onCancel={(key) => {
                const targetEntry = entries.find((item) => item.key === key)
                if (targetEntry) removeEntry(targetEntry, 'Başvurun iptal edildi.')
              }}
            />
          )
        })()}

        {page === 'settings' && (
          <div className="grid gap-6">
            <SettingsPanel
              reviewCount={localReviews.length}
              messageCount={0}
              onClearLocal={() => {
                localStorage.removeItem('kk_reviews')
                localStorage.removeItem('kk_messages')
                localStorage.removeItem('kk_saved')
                window.location.reload()
              }}
              onAnnounce={(msg) => announce(msg)}
            />
            <AccessibilityPanel
              settings={a11y}
              onChange={setA11y}
              onAnnounce={(msg) => announce(msg)}
            />
            <FeedbackPanel
              items={feedbackItems}
              isAdmin={false}
              onSubmit={submitFeedback}
              events={events.map((ev) => ({ id: ev.id, title: ev.title }))}
              mentors={mentors.map((m) => ({ id: m.id, name: m.name }))}
            />
          </div>
        )}

        {page === 'privacy' && (
          <PrivacySafetyPanel
            settings={privacySettings}
            reports={safetyReports}
            alumni={alumni.map((a) => ({ id: a.id, name: a.name, company: a.company, city: a.city }))}
            onUpdateSettings={(next) => {
              setPrivacySettings(next)
              logAudit({
                category: 'privacy',
                action: 'Gizlilik ayarları güncellendi',
                targetType: 'privacy_settings',
                targetLabel: 'İletişim ve görünürlük',
              })
              announce('Gizlilik ve iletişim ayarların kaydedildi.')
            }}
            onUnblock={(id, name) => toggleBlockUser(id, name)}
            onSubmitReport={(targetId, targetName, reason, details) => {
              const report: SafetyReport = {
                id: `rep-${Date.now()}`,
                targetId,
                targetName,
                reason,
                details,
                createdAt: new Date().toLocaleDateString('tr-TR'),
                status: 'İnceleniyor',
              }
              setSafetyReports((prev) => [report, ...prev])
              logAudit({
                category: 'moderation',
                action: 'Güvenlik bildirimi gönderildi',
                targetType: 'safety_report',
                targetId: report.id,
                targetLabel: targetName,
                severity: 'critical',
                details: `${reason} · ${details}`,
              })
              announce(`${targetName} hakkında bildirimin alındı.`)
            }}
            onClearReports={() => {
              setSafetyReports([])
              logAudit({
                category: 'moderation',
                action: 'Güvenlik bildirim geçmişi temizlendi',
                targetType: 'safety_report',
                severity: 'warning',
              })
              announce('Bildirim geçmişi temizlendi.')
            }}
          />
        )}

        {page === 'inbox' && <InboxPanel senderName={profile.name} onAnnounce={(msg) => announce(msg)} />}
        {page === 'following' && <FollowingPanel followedIds={followedIds} onToggleFollow={toggleFollow} onOpenProfile={(id) => setPanel({ kind: 'person', id })} />}
        {page === 'saved' && (
          <SavedPanel
            items={savedItems}
            onRemove={(kind, id) => {
              setSavedItems((prev) => {
                const next = prev.filter((x) => !(x.kind === kind && x.id === id))
                saveList(next)
                announce('Kaydedilenlerden çıkarıldı.')
                return next
              })
            }}
            onOpen={(item) => {
              if (item.kind === 'alumni') setPanel({ kind: 'person', id: item.id })
              else if (item.kind === 'job') setPanel({ kind: 'job', id: item.id })
              else setPanel({ kind: 'event', id: item.id })
            }}
            onClearAll={() => {
              setSavedItems([])
              saveList([])
              announce('Kaydedilenler temizlendi.')
            }}
          />
        )}

        {page === 'admin' && role === 'Üniversite Yöneticisi' && <>
          <PageTitle title="Yönetim Paneli" description="Öğrenci, mezun, etkileşim ve güvenlik metriklerini grafiklerle izle; talepleri ve mezun doğrulamalarını yönet." icon="shield"/>
          <AdminAnalyticsPanel
            studentCount={accounts.filter((a) => a.role === 'Öğrenci').length + 1}
            alumniCount={alumni.length}
            activeUserCount={Math.max(accounts.length + 2, alumni.length + 1)}
            mentorCount={mentors.length}
            jobCount={jobs.length}
            eventCount={events.length}
            entries={entries}
            reportCount={safetyReports.length}
            blockedCount={privacySettings.blockedIds.length}
            selectedKind={recordFilter}
            onSelectKind={(kind) => setRecordFilter(kind)}
            onAnnounce={(msg, error) => announce(msg, error)}
          />
          <section className="mb-6">
            <AuditLogPanel
              logs={auditLogs}
              onClearLogs={() => {
                setAuditLogs([])
                saveAuditLogs([])
                announce('Denetim kayıtları temizlendi.')
              }}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
          <section className="mb-6">
            <MentoringImpactPanel
              role={role}
              currentUserId={sessionId}
              currentUserName={profile.name}
              mentorOptions={mentors.map((m) => m.name)}
              records={impactRecords}
              onAddPreGoal={handleAddImpactPreGoal}
              onUpdatePostGoal={handleUpdateImpactPostGoal}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
          <section className="mb-6">
            <VirtualCareerFairPanel
              role={role}
              currentUserId={sessionId}
              currentUserName={profile.name}
              currentUserDepartment={profile.department}
              defaultCompany={profile.company}
              defaultCity={profile.city}
              booths={fairBooths}
              requests={fairRequests}
              onCreateBooth={handleCreateFairBooth}
              onToggleBoothStatus={handleToggleFairBoothStatus}
              onRequestMeeting={handleRequestFairMeeting}
              onDecideRequest={handleDecideFairRequest}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
          <section className="mb-6">
            <BlockTitle title="Mezun Doğrulama Talepleri" description="Mezunların üniversite bağlantısı başvurularını incele, onayla veya reddet."/>
            {verificationRequests.length ? (
              <div className={`${card} divide-y divide-line`}>
                {verificationRequests.map((req) => (
                  <div key={req.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="font-extrabold">{req.alumniName}</strong>
                        <VerifiedBadge status={req.status} />
                        <span className="text-xs text-muted">{req.submittedAt}</span>
                      </div>
                      <p className="mt-1 text-sm text-muted">{req.department}{req.company ? ` · ${req.company}` : ''}{req.gradYear ? ` · ${req.gradYear}` : ''}</p>
                      <p className="mt-1 text-sm text-navy">{req.evidenceNote}</p>
                      {req.reviewerNote && <p className="mt-1 text-xs font-semibold text-brand">Not: {req.reviewerNote}</p>}
                    </div>
                    {req.status === 'pending' && (
                      <div className="grid gap-2 sm:w-64">
                        <input
                          className={field}
                          placeholder="İsteğe bağlı inceleme notu"
                          value={reviewerNotes[req.id] ?? ''}
                          onChange={(e) => setReviewerNotes((prev) => ({ ...prev, [req.id]: e.target.value }))}
                        />
                        <div className="flex gap-2">
                          <button type="button" className={`${solid} flex-1 px-3`} onClick={() => reviewVerification(req.id, 'verified')}>Onayla</button>
                          <button type="button" className={`${outline} flex-1 px-3`} onClick={() => reviewVerification(req.id, 'rejected')}>Reddet</button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <Empty>Henüz mezun doğrulama talebi yok.</Empty>
            )}
          </section>
          <section className="mb-6">
            <DigitalAlumniCardPanel
              role={role}
              currentUserId={sessionId}
              currentUserName={profile.name}
              profile={profile}
              verificationStatus={myVerificationStatus}
              registry={digitalCards}
              checkLogs={cardCheckLogs}
              onIssueCard={(cardItem) => setDigitalCards((prev) => ({ ...prev, [cardItem.alumniId]: cardItem }))}
              onRecordCheck={(log) => setCardCheckLogs((prev) => [log, ...prev])}
              onAnnounce={(msg, error) => announce(msg, error)}
            />
          </section>
          <section className="mb-6">
            <FeedbackPanel
              items={feedbackItems}
              isAdmin={true}
              onSubmit={submitFeedback}
              events={events.map((ev) => ({ id: ev.id, title: ev.title }))}
              mentors={mentors.map((m) => ({ id: m.id, name: m.name }))}
            />
          </section>
          <div className="mb-6 grid gap-3 sm:grid-cols-3">{(Object.keys(kindText) as RecordKind[]).map((kind) => <button key={kind} aria-pressed={recordFilter === kind} onClick={() => setRecordFilter(recordFilter === kind ? '' : kind)} className={`${card} p-4 text-left hover:border-brand ${recordFilter === kind ? 'ring-2 ring-brand' : ''}`}><strong className="block text-2xl font-extrabold">{entries.filter((entry) => entry.kind === kind).length}</strong><span className="text-sm font-bold text-muted">{kindText[kind]} Kayıtları</span></button>)}</div><BlockTitle title="Pilot İşlem Kayıtları" action={recordFilter ? 'Tüm kayıtları göster' : undefined} onAction={() => setRecordFilter('')}/>{records(entries.filter((entry) => !recordFilter || recordFilter === entry.kind), true)}
        </>}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm font-semibold text-muted"><span>KampüsKöprü · Üniversite Kariyer Ağı</span><span>Pilot sürüm · Veriler yalnızca bu tarayıcıda saklanır.</span></footer>
        <SupabaseConfigNotice />
      </main>
    </div>

    {cvBuilderOpen && (
      <CvBuilderModal
        initialData={{
          fullName: profile.name,
          email: profile.email,
          phone: profile.phone,
          department: profile.department,
          classYear: profile.classYear,
          gradYear: profile.gradYear ? String(profile.gradYear) : '',
          city: profile.city,
          summary: profile.bio,
          skills: profile.skills,
          experience: profile.cv,
          verifiedSkills: endorsedSkillsForProfile,
        }}
        onClose={() => setCvBuilderOpen(false)}
        onSyncProfileCv={(cvText) => {
          const nextProfile = { ...profile, cv: cvText }
          if (account) {
            setAccounts((all) => all.map((a) => (a.id === account.id ? { ...a, profile: nextProfile } : a)))
          } else {
            setProfiles((all) => ({ ...all, [role]: nextProfile }))
          }
        }}
        onAnnounce={(msg) => announce(msg)}
      />
    )}
    {reviewTarget && <ReviewErrorBoundary onClose={() => setReviewTarget(null)}><MentoringReviewModal appointmentId={reviewTarget.appointmentId} studentId={profile?.email ?? 'demo-student'} alumniId={reviewTarget.alumniId} alumniName={reviewTarget.alumniName} onClose={() => setReviewTarget(null)} onSubmitted={(saved) => { const item = { id: saved?.id ?? 'loc-' + Date.now(), alumniId: reviewTarget.alumniId, rating: saved?.rating ?? 5, comment: saved?.comment ?? '', author: profile?.name ?? 'Öğrenci', createdAt: new Date().toLocaleDateString('tr-TR') }; setLocalReviews((prev) => [item, ...prev]); setAlumniRatings((prev) => { const cur = prev[reviewTarget.alumniId] ?? { avg: 0, count: 0 }; const count = cur.count + 1; const avg = (cur.avg * cur.count + item.rating) / count; return { ...prev, [reviewTarget.alumniId]: { avg, count } } }); setReviewTarget(null); announce('Değerlendirmen kaydedildi!') }} /></ReviewErrorBoundary>}
    {panel?.kind === 'person' && person ? (
      <AlumniProfileModal
        person={person}
        senderName={profile.name}
        earnedBadges={getProfileBadges(person.id)}
        onClose={() => setPanel(null)}
        onBookCoffee={(al) => booking(al.id)}
        onAnnounce={(msg) => announce(msg)}
        isFollowing={followedIds.includes(person.id)}
        onToggleFollow={(al) => toggleFollow(al.id, al.name)}
        isSaved={savedItems.some((x) => x.kind === 'alumni' && x.id === person.id)}
        onToggleSave={(al) => handleToggleSave({ id: al.id, kind: 'alumni', title: al.name, subtitle: [al.title, al.company].filter(Boolean).join(' · '), meta: al.city })}
      />
    ) : panel && <Modal key={panel.kind} title={panel.kind === 'account' ? 'Demo Hesabı' : panel.kind === 'search' ? 'KampüsKöprü’de Ara' : panel.kind === 'notifications' ? 'Bildirimler' : panel.kind === 'booking' ? 'Kahve Molası Randevusu' : panel.kind === 'apply' ? 'Başvuru Formu' : panel.kind === 'person' ? 'Mezun Profili' : panel.kind === 'job' ? 'Kariyer Fırsatı' : 'Etkinlik Detayı'} close={() => setPanel(null)}>
      {panel.kind === 'account' && <><p className="mb-3 text-sm text-muted">Bir rol seç ve örnek profille giriş yap veya demo profilini kişiselleştir. Kayıtlı hesabın değişmez; ona dönmek için yeniden giriş yap.</p><div className="mb-4 grid gap-2 sm:grid-cols-3">{roles.map((r, i) => <button key={r} aria-pressed={chooseRole === r} onClick={() => { setChooseRole(r); setStaffAuthEmail(r === 'Üniversite Yöneticisi' ? 'yonetici@kampuskopru.edu.tr' : r === 'Mezun' ? 'mezun@kampuskopru.edu.tr' : ''); setToast('') }} className={`${button} border ${chooseRole === r ? 'border-brand bg-[#eaf2fc] text-brand' : 'border-line text-navy hover:bg-canvas'}`}><Icon name={i === 2 ? 'shield' : i === 1 ? 'users' : 'user'} size={17}/>{r}</button>)}</div>{(chooseRole === 'Mezun' || chooseRole === 'Üniversite Yöneticisi') && <div className="mb-4 grid gap-2 rounded-xl border border-line bg-canvas p-3"><p className="text-xs font-bold text-muted">Rol doğrulaması: {expectedStaffEmail} (şifre en az 6 karakter)</p><input className={field} type="email" placeholder="Kurumsal e-posta" value={staffAuthEmail} onChange={(e) => setStaffAuthEmail(e.target.value)}/><input className={field} type="password" placeholder="Şifre" value={staffAuthPass} onChange={(e) => setStaffAuthPass(e.target.value)}/><button type="button" className={outline} onClick={() => { setStaffAuthEmail(expectedStaffEmail); setStaffAuthPass('demo123') }}>Demo Bilgilerini Doldur</button></div>}{create && chooseRole !== 'Üniversite Yöneticisi' ? <form className="grid gap-3" noValidate onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const name = String(data.get('name')).trim(), department = String(data.get('department')).trim(), email = emailKey(String(data.get('email')))
        if (!name || !department || !validEmail(email)) { announce('Adını, bölümünü ve geçerli bir e-posta adresini gir.', true); return }
        if (accounts.some((a) => a.email === email)) { announce('Bu e-posta kayıtlı bir hesaba ait.', true); return }
        setProfiles((all) => ({ ...all, [chooseRole]: { ...all[chooseRole], name, email, department, bio: '' } }))
        signIn(chooseRole)
        announce('Örnek profil güncellendi.')
      }}><Field label="Ad ve soyad"><input className={field} name="name" required maxLength={64}/></Field><Field label="E-posta"><input className={field} name="email" type="email" required/></Field><Field label="Bölüm"><input className={field} name="department" required maxLength={90}/></Field><div className="flex flex-wrap gap-2"><button className={solid}>Profili Oluştur</button><button type="button" className={outline} onClick={() => setCreate(false)}>Geri Dön</button></div></form> : <div className="flex flex-wrap gap-2"><button className={solid} onClick={() => { if (chooseRole === 'Mezun' || chooseRole === 'Üniversite Yöneticisi') { if (staffAuthEmail.trim().toLowerCase() !== expectedStaffEmail || staffAuthPass.trim().length < 6) { announce(`Bu rol için ${expectedStaffEmail} ve en az 6 karakter şifre gir.`, true); return } } signIn(chooseRole) }}>{chooseRole === 'Üniversite Yöneticisi' ? 'Yönetici Demosu' : 'Demo Girişi Yap'}<Icon name="arrow" size={16}/></button>{chooseRole !== 'Üniversite Yöneticisi' && <button className={outline} onClick={() => { setCreate(true); setToast('') }}>Demo Profili Oluştur</button>}</div>}</>}
      {panel.kind === 'booking' && person && (currentBooking && currentBooking.status !== 'Reddedildi' ? <div className={`${card} grid gap-3 p-4`}>
        <div role="status"><h3 className="font-extrabold">{currentBooking.status === 'Onaylandı' ? 'Randevun Onaylandı' : 'Randevu Talebin Alındı'}</h3><p className="mt-1 text-sm text-muted">{currentBooking.status === 'Onaylandı' ? 'Görüşme saatin ayrıldı.' : 'Görüşme, mentor veya yönetici onayından sonra kesinleşir.'}</p></div>
        <p className="text-sm font-semibold text-muted">{person.name} · {currentBooking.date}{currentBooking.minutes ? ` · ${currentBooking.minutes} dakika` : ''}</p>
        <div className="flex flex-wrap items-center gap-2"><Tag color={currentBooking.status === 'Onaylandı' ? 'green' : 'blue'}>{currentBooking.status}</Tag><button className={outline} onClick={() => { removeEntry(currentBooking, 'Randevu talebin iptal edildi.'); setPanel(null) }}>Talebi İptal Et</button><button className={solid} onClick={() => go('coffee')}>Randevularımı Gör</button></div>
      </div> : <form onSubmit={(e) => {
        e.preventDefault()
        if (!bookingTimes.includes(time) || isOccupied(person.id, time)) return
        saveEntry('mentoring', person.id, 'Beklemede', { note: note.trim(), date: meetingDate(bookingDays[day], time), minutes: slotMinutes(time) })
      }} className="grid gap-4">
        <p className="text-sm font-semibold text-muted">{person.name} · Çevrim içi · Türkiye saati</p>
        <fieldset><legend className="mb-2 text-sm font-extrabold">Gün seç</legend><div className="flex flex-wrap gap-2">{bookingDays.map((d, i) => <button type="button" key={i} aria-pressed={day === i} className={day === i ? solid : outline} onClick={() => { setDay(i); setTime('') }}>{trDate(d, { day: 'numeric', month: 'short', weekday: 'short' })}</button>)}</div></fieldset>
        <fieldset><legend className="mb-2 text-sm font-extrabold">Saat aralığı seç</legend><div className="flex flex-wrap gap-2">{bookingTimes.map((slot) => {
          const occupied = isOccupied(person.id, slot)
          return <button type="button" key={slot} disabled={occupied} aria-pressed={time === slot} className={time === slot ? solid : outline} onClick={() => setTime(slot)}>{slot}–{slotEnd(slot)} · {occupied ? 'Dolu' : `${slotMinutes(slot)} dk`}</button>
        })}{!bookingTimes.length && <p className="text-sm text-muted">Bu mentor henüz saat paylaşmadı.</p>}</div></fieldset>
        <Field label="Soru şablonu"><select className={field} defaultValue="" onChange={(e) => { const template = templates.find((t) => t.title === e.target.value); if (template) setNote(template.text) }}><option value="">İsteğe bağlı şablon seç</option>{templates.map((t) => <option key={t.title}>{t.title}</option>)}</select></Field>
        <Field label="Mentoruna not"><textarea className={field} rows={3} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Görüşmede ne konuşmak istersin?"/></Field>
        <button className={`${solid} justify-self-start`} disabled={!time || isOccupied(person.id, time)}>Randevu Talebi Gönder</button>
      </form>)}
      {panel.kind === 'job' && job && <div className="grid gap-3"><h3 className="text-lg font-extrabold">{job.title}</h3><p className="text-sm font-semibold text-muted">{job.company} · {job.city} · {job.type}</p><p className="text-sm leading-relaxed text-muted">{job.text}</p>{existing('application', job.id) ? <Tag color="green">Başvuru: {existing('application', job.id)?.status}</Tag> : <button className={`${solid} justify-self-start`} onClick={() => setPanel({ kind: 'apply', id: job.id })}>Başvuru Yap<Icon name="arrow" size={16}/></button>}</div>}
      {panel.kind === 'apply' && job && <form className="grid gap-3" noValidate onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const name = String(data.get('name')).trim(), email = emailKey(String(data.get('email'))), note = String(data.get('motivation')).trim()
        if (!name || !validEmail(email) || !note) { announce('Adını, geçerli bir e-posta adresini ve başvuru notunu gir.', true); return }
        if (saveEntry('application', job.id, 'Gönderildi', { name, email, note })) { setPanel(null); announce('Demo başvurun gönderildi.') }
      }}><p className="text-sm font-extrabold">{job.title} · {job.company}</p><Field label="Ad ve soyad"><input className={field} name="name" defaultValue={profile.name} required maxLength={64}/></Field><Field label="E-posta"><input className={field} type="email" name="email" defaultValue={profile.email} required/></Field><Field label="Başvuru notu"><textarea className={field} name="motivation" required rows={3} maxLength={500} placeholder="Bu fırsatla neden ilgileniyorsun?"/></Field><p className="text-sm text-muted">Bu demo başvurusu şirkete iletilmez.</p><button className={`${solid} justify-self-start`}>Başvuruyu Gönder</button></form>}
      {panel.kind === 'event' && event && <div className="grid gap-3"><h3 className="text-lg font-extrabold">{event.title}</h3><p className="text-sm font-semibold text-muted">{trDate(dateAfter(event.offset), { weekday: 'long', day: 'numeric', month: 'long' })} · {event.hour} · {event.place}</p><p className="text-sm leading-relaxed text-muted">{event.text}</p>{(() => { const entry = existing('registration', event.id); return entry ? <div className="flex flex-wrap items-center gap-3"><Tag color="green"><Icon name="check" size={14}/>Kayıtlısın</Tag><button className={outline} onClick={() => removeEntry(entry, 'Etkinlik kaydın iptal edildi.')}>Kaydı İptal Et</button></div> : <button className={`${solid} justify-self-start`} onClick={() => register(event)}>Etkinliğe Kaydol<Icon name="arrow" size={16}/></button> })()}</div>}
      {panel.kind === 'notifications' && <div className="grid gap-3"><p className="text-sm text-muted">Demo hesabındaki son işlemler ve durumları.</p>{own.length ? [...own].reverse().slice(0, 5).map((e) => <button key={e.key} className={`${outline} justify-between text-left`} onClick={() => go(e.kind === 'mentoring' ? 'coffee' : e.kind === 'application' ? 'jobs' : 'events')}><span>{titleOf(e)} · {e.status}</span><Icon name="chevron" size={16}/></button>) : <Empty>Henüz yeni bildirimin yok.</Empty>}</div>}
      {panel.kind === 'search' && <div className="grid gap-3"><Field label="Arama terimi"><input className={field} value={globalQuery} onChange={(e) => setGlobalQuery(e.target.value)} placeholder="Örneğin: Elif, staj, YHT"/></Field>{(() => { const q = norm(globalQuery.trim()); const results = [...alumni.map((p) => ({ id: p.id, title: p.name, meta: p.company, kind: 'person' as const })), ...(role !== 'Mezun' ? jobs.map((j) => ({ id: j.id, title: j.title, meta: j.company, kind: 'job' as const })) : []), ...events.map((e) => ({ id: e.id, title: e.title, meta: e.place, kind: 'event' as const }))].filter((item) => q && norm(`${item.title} ${item.meta}`).includes(q)); return results.length ? results.map((item) => <button key={item.id} className={`${outline} justify-between text-left`} onClick={() => setPanel({ kind: item.kind, id: item.id })}><span>{item.title}<span className="block text-sm font-medium text-muted">{item.meta}</span></span><Icon name="chevron" size={16}/></button>) : <p className="text-sm text-muted">{q ? 'Eşleşen sonuç bulunamadı.' : 'Sonuçları görmek için bir arama terimi yaz.'}</p> })()}</div>}
      {toastError && toast && <p role="alert" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">{toast}</p>}
    </Modal>}
    {!panel && <div role={toastError ? 'alert' : 'status'} aria-live={toastError ? 'assertive' : 'polite'} className={`pointer-events-none fixed right-4 bottom-4 left-4 z-50 sm:left-auto ${toast ? 'visible' : 'invisible'}`}>{toast && <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold shadow-lg ${toastError ? 'bg-amber-50 text-amber-900' : 'bg-navy text-white'}`}><Icon name={toastError ? 'close' : 'check'} size={18}/>{toast}</div>}</div>}
  </div>
}