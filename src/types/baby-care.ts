export type EventType = 'feeding' | 'solid' | 'poop' | 'outdoor' | 'bath'

export type TrendMetric = 'milk' | 'solid' | 'poop' | 'outdoor'

export type FeedingMethod = 'breast' | 'formula' | 'bottle'

export type PoopTexture = 'dry' | 'normal' | 'loose'

export type PoopColor = 'yellow' | 'brown' | 'green' | 'other'

export type PoopSize = 'small' | 'normal' | 'large'

export interface BabyProfile {
  name: string
  birthDate: string
  milkTargetMl: number
  solidTargetGram: number
  caregiver: string
}

export interface ReminderSettings {
  feedIntervalMinutes: number
  summaryTime: string
  newFoodObservationEnabled: boolean
}

export interface CloudSyncSettings {
  syncId: string
  syncSecret: string
  deviceLabel: string
  lastUploadedAt: string | null
  lastDownloadedAt: string | null
  lastRemoteUpdatedAt: string | null
  lastRemoteDeviceLabel: string
}

export interface CareEvent {
  id: string
  type: EventType
  timestamp: string
  notes: string
  amount?: number
  subtype?: FeedingMethod
  foodName?: string
  isNewFood?: boolean
  reaction?: string
  poopTexture?: PoopTexture
  poopColor?: PoopColor
  poopSize?: PoopSize
  location?: string
}

export interface DailyAggregate {
  dateKey: string
  milk: number
  solid: number
  poop: number
  outdoor: number
  bath: number
}

export interface LogGroup {
  dateKey: string
  label: string
  items: CareEvent[]
}

export interface BabyCareSnapshot {
  schemaVersion: number
  snapshotAt: string
  profile: BabyProfile
  reminders: ReminderSettings
  events: CareEvent[]
}

export interface StoredBabyCareState extends BabyCareSnapshot {
  cloudSync: CloudSyncSettings
}

export interface CloudSyncCredentials {
  syncId: string
  syncSecret: string
  deviceLabel?: string
}

export interface CloudSyncResultMeta {
  updatedAt: string
  snapshotAt: string
  eventCount: number
  deviceLabel: string
}

export interface CloudSyncPullResult extends CloudSyncResultMeta {
  snapshot: BabyCareSnapshot
}
