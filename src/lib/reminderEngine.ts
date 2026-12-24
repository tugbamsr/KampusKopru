import { pushNotification, type AppNotification } from './notifications'

export interface ReminderEvent {
  id: string
  title: string
  offset: number
  hour?: string
  place?: string
}

export interface ReminderEntry {
  id: string
  kind: 'booking' | 'application' | 'event'
  targetId: string
  label: string
  status: string
  when?: string
}

export function runReminderChecks(params: {
  events: ReminderEvent[]
  entries: ReminderEntry[]
  registeredEventIds: string[]
  allowBrowser?: boolean
  sound?: boolean
}): AppNotification[] {
  let list: AppNotification[] = []

  for (const ev of params.events) {
    if (!params.registeredEventIds.includes(ev.id)) continue
    if (ev.offset <= 2) {
      const dayText = ev.offset === 0 ? 'Bugün' : ev.offset === 1 ? 'Yarın' : `${ev.offset} gün sonra`
      list = pushNotification(
        {
          kind: 'event',
          title: `Yaklaşan Etkinlik: ${ev.title}`,
          body: `${dayText}${ev.hour ? ` · ${ev.hour}` : ''}${ev.place ? ` · ${ev.place}` : ''}`,
          dedupeKey: `event-soon-${ev.id}`,
        },
        { allowBrowser: params.allowBrowser, sound: params.sound }
      )
    }
  }

  for (const entry of params.entries) {
    if (entry.kind !== 'booking') continue
    if (entry.status === 'Onaylandı' || entry.status === 'Beklemede') {
      list = pushNotification(
        {
          kind: 'booking',
          title: `Kahve Molası Randevusu (${entry.status})`,
          body: `${entry.label}${entry.when ? ` · ${entry.when}` : ''}`,
          dedupeKey: `booking-${entry.id}-${entry.status}`,
        },
        { allowBrowser: params.allowBrowser, sound: params.sound }
      )
    }
  }

  return list
}
