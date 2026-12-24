export type AppNotificationKind = 'event' | 'booking' | 'message'

export interface AppNotification {
  id: string
  kind: AppNotificationKind
  title: string
  body: string
  createdAt: string
  read: boolean
  dedupeKey?: string
}

const KEY = 'kk_notifications'

export function loadNotifications(): AppNotification[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function saveNotifications(items: AppNotification[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, 50)))
  } catch {}
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  if (Notification.permission === 'granted') return 'granted'
  return Notification.requestPermission()
}

export function pushNotification(
  input: Omit<AppNotification, 'id' | 'createdAt' | 'read'>,
  options?: { sound?: boolean; allowBrowser?: boolean }
): AppNotification[] {
  const current = loadNotifications()
  if (input.dedupeKey && current.some((n) => n.dedupeKey === input.dedupeKey)) {
    return current
  }

  const nextItem: AppNotification = {
    ...input,
    id: 'notif-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    createdAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    read: false,
  }

  const updated = [nextItem, ...current]
  saveNotifications(updated)

  if (options?.allowBrowser && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(nextItem.title, {
        body: nextItem.body,
        tag: nextItem.dedupeKey || nextItem.id,
      })
    } catch {}
  }

  if (options?.sound) {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (Ctx) {
        const ctx = new Ctx()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = 740
        gain.gain.value = 0.04
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.12)
      }
    } catch {}
  }

  return updated
}
