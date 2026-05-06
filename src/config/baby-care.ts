import type { EventType, FeedingMethod, PoopColor, PoopSize, PoopTexture, TrendMetric } from '@/types/baby-care'

export const EVENT_TYPE_OPTIONS = [
  {
    type: 'feeding',
    label: '喝奶',
    shortLabel: '奶',
    description: '记录奶量与喂养方式',
    accent: 'var(--color-milk)',
    softBackground: 'rgba(126, 201, 195, 0.16)'
  },
  {
    type: 'solid',
    label: '辅食',
    shortLabel: '辅',
    description: '记录克数、新食材与反应',
    accent: 'var(--color-solid)',
    softBackground: 'rgba(246, 179, 125, 0.16)'
  },
  {
    type: 'poop',
    label: '便便',
    shortLabel: '便',
    description: '记录时间、颜色和性状',
    accent: 'var(--color-poop)',
    softBackground: 'rgba(199, 154, 107, 0.15)'
  },
  {
    type: 'outdoor',
    label: '户外',
    shortLabel: '外',
    description: '记录外出时长与地点',
    accent: 'var(--color-outdoor)',
    softBackground: 'rgba(139, 191, 139, 0.16)'
  },
  {
    type: 'bath',
    label: '洗澡',
    shortLabel: '澡',
    description: '记录洗澡时间与时长',
    accent: 'var(--color-bath)',
    softBackground: 'rgba(112, 169, 216, 0.16)'
  }
] as Array<{
  type: EventType
  label: string
  shortLabel: string
  description: string
  accent: string
  softBackground: string
}>

export const TREND_METRIC_OPTIONS = [
  { metric: 'milk', label: '奶量', unit: 'ml', accent: 'var(--color-milk)' },
  { metric: 'solid', label: '辅食', unit: 'g', accent: 'var(--color-solid)' },
  { metric: 'poop', label: '便便频次', unit: '次', accent: 'var(--color-poop)' },
  { metric: 'outdoor', label: '户外', unit: '分钟', accent: 'var(--color-outdoor)' }
] as Array<{
  metric: TrendMetric
  label: string
  unit: string
  accent: string
}>

export const FEEDING_METHOD_OPTIONS: Array<{ value: FeedingMethod; label: string }> = [
  { value: 'breast', label: '亲喂' },
  { value: 'formula', label: '奶粉' },
  { value: 'bottle', label: '瓶喂' }
]

export const POOP_TEXTURE_OPTIONS: Array<{ value: PoopTexture; label: string }> = [
  { value: 'dry', label: '偏干' },
  { value: 'normal', label: '正常' },
  { value: 'loose', label: '偏稀' }
]

export const POOP_COLOR_OPTIONS: Array<{ value: PoopColor; label: string }> = [
  { value: 'yellow', label: '黄色' },
  { value: 'brown', label: '棕色' },
  { value: 'green', label: '绿色' },
  { value: 'other', label: '其他' }
]

export const POOP_SIZE_OPTIONS: Array<{ value: PoopSize; label: string }> = [
  { value: 'small', label: '少量' },
  { value: 'normal', label: '正常' },
  { value: 'large', label: '较多' }
]

export function getEventTypeOption(type: EventType) {
  return EVENT_TYPE_OPTIONS.find((item) => item.type === type) ?? EVENT_TYPE_OPTIONS[0]
}

export function getTrendMetricOption(metric: TrendMetric) {
  return TREND_METRIC_OPTIONS.find((item) => item.metric === metric) ?? TREND_METRIC_OPTIONS[0]
}
