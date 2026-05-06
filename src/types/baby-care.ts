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

export interface StoredBabyCareState {
  profile: BabyProfile
  reminders: ReminderSettings
  events: CareEvent[]
}
