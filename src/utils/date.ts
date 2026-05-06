const zhDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  weekday: 'short'
})

const zhTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
})

const zhDateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
})

export function padNumber(value: number) {
  return String(value).padStart(2, '0')
}

export function getDateKey(dateLike: string | Date) {
  const date = typeof dateLike === 'string' ? new Date(dateLike) : dateLike
  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}`
}

export function formatDateLabel(dateLike: string | Date) {
  const date = typeof dateLike === 'string' ? new Date(dateLike) : dateLike
  return zhDateFormatter.format(date)
}

export function formatTimeLabel(dateLike: string | Date) {
  const date = typeof dateLike === 'string' ? new Date(dateLike) : dateLike
  return zhTimeFormatter.format(date)
}

export function formatDateTimeLabel(dateLike?: string | Date | null) {
  if (!dateLike) {
    return '尚未同步'
  }

  const date = typeof dateLike === 'string' ? new Date(dateLike) : dateLike
  return zhDateTimeFormatter.format(date)
}

export function formatDateTimeInput(dateLike: string | Date) {
  const date = typeof dateLike === 'string' ? new Date(dateLike) : dateLike
  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}T${padNumber(date.getHours())}:${padNumber(date.getMinutes())}`
}

export function parseDateTimeInput(value: string) {
  return new Date(value).toISOString()
}

export function isSameDay(target: string | Date, compare: Date = new Date()) {
  return getDateKey(target) === getDateKey(compare)
}

export function getRecentDateKeys(days: number) {
  return Array.from({ length: days }).map((_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - (days - index - 1))
    return getDateKey(date)
  })
}

export function formatDayGroupLabel(dateKey: string) {
  const todayKey = getDateKey(new Date())
  if (dateKey === todayKey) {
    return '今天'
  }

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  if (dateKey === getDateKey(yesterday)) {
    return '昨天'
  }

  return formatDateLabel(dateKey)
}

export function formatDuration(minutes: number) {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const remain = minutes % 60
    return remain ? `${hours}小时${remain}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

export function humanizeRelativeTime(dateLike?: string | Date | null) {
  if (!dateLike) {
    return '暂无记录'
  }

  const date = typeof dateLike === 'string' ? new Date(dateLike) : dateLike
  const diff = Date.now() - date.getTime()
  const minutes = Math.floor(diff / 60000)

  if (minutes < 60) {
    return `${Math.max(minutes, 1)} 分钟前`
  }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours} 小时前`
  }

  const days = Math.floor(hours / 24)
  return `${days} 天前`
}

export function getAgeText(birthDate: string) {
  const birth = new Date(birthDate)
  const now = new Date()
  const totalMonths =
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  const days = now.getDate() - birth.getDate()
  const months = Math.max(totalMonths - (days < 0 ? 1 : 0), 0)
  const remainDays =
    days >= 0 ? days : new Date(now.getFullYear(), now.getMonth(), 0).getDate() + days
  return `${months}个月${Math.max(remainDays, 0)}天`
}
