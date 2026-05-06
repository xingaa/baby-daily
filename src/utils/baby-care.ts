import {
  FEEDING_METHOD_OPTIONS,
  POOP_COLOR_OPTIONS,
  POOP_SIZE_OPTIONS,
  POOP_TEXTURE_OPTIONS,
  getEventTypeOption,
  getTrendMetricOption
} from '@/config/baby-care'
import type { CareEvent, TrendMetric } from '@/types/baby-care'
import { formatDuration } from './date'

function getOptionLabel<T extends string>(options: Array<{ value: T; label: string }>, value?: T) {
  return options.find((item) => item.value === value)?.label ?? ''
}

export function formatEventHeadline(event: CareEvent) {
  if (event.type === 'feeding') {
    const method = getOptionLabel(FEEDING_METHOD_OPTIONS, event.subtype)
    return `${event.amount ?? 0} ml ${method}`.trim()
  }

  if (event.type === 'solid') {
    const food = event.foodName ? ` · ${event.foodName}` : ''
    return `${event.amount ?? 0} g${food}`
  }

  if (event.type === 'poop') {
    const texture = getOptionLabel(POOP_TEXTURE_OPTIONS, event.poopTexture)
    const color = getOptionLabel(POOP_COLOR_OPTIONS, event.poopColor)
    return [texture, color].filter(Boolean).join(' / ') || '便便记录'
  }

  if (event.type === 'outdoor') {
    return formatDuration(event.amount ?? 0)
  }

  if (event.type === 'bath') {
    return `${event.amount ?? 0} 分钟`
  }

  return getEventTypeOption(event.type).label
}

export function formatEventSubline(event: CareEvent) {
  if (event.type === 'solid') {
    if (event.isNewFood && event.reaction) {
      return `新食材观察：${event.reaction}`
    }
    return event.isNewFood ? '今日新食材' : event.notes || '宝宝状态稳定'
  }

  if (event.type === 'poop') {
    const size = getOptionLabel(POOP_SIZE_OPTIONS, event.poopSize)
    return size || event.notes || '记录排便状态'
  }

  if (event.type === 'outdoor') {
    return event.location || event.notes || '记录户外时长'
  }

  if (event.type === 'bath') {
    return event.notes || '洗澡记录'
  }

  return event.notes || getEventTypeOption(event.type).description
}

export function formatMetricValue(metric: TrendMetric, value: number) {
  const option = getTrendMetricOption(metric)
  return `${value}${option.unit}`
}
