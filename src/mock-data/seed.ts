import type {
  BabyCareSnapshot,
  BabyProfile,
  CareEvent,
  ReminderSettings
} from '@/types/baby-care'

function createDate(daysAgo: number, hour: number, minute: number) {
  const date = new Date()
  date.setHours(hour, minute, 0, 0)
  date.setDate(date.getDate() - daysAgo)
  return date.toISOString()
}

function createBirthDate(monthsAgo: number) {
  const date = new Date()
  date.setMonth(date.getMonth() - monthsAgo)
  date.setDate(date.getDate() - 12)
  return date.toISOString()
}

const profile: BabyProfile = {
  name: '果果',
  birthDate: createBirthDate(7),
  milkTargetMl: 780,
  solidTargetGram: 110,
  caregiver: '妈妈 / 爸爸 / 外婆'
}

const reminders: ReminderSettings = {
  feedIntervalMinutes: 180,
  summaryTime: '21:00',
  newFoodObservationEnabled: true
}

function generateSeedEvents() {
  const events: CareEvent[] = []

  Array.from({ length: 10 }).forEach((_, index) => {
    const day = 9 - index
    const baseMilk = 720 + day * 8

    events.push(
      {
        id: `milk-morning-${day}`,
        type: 'feeding',
        timestamp: createDate(day, 6, 40),
        amount: Math.round(baseMilk * 0.22),
        subtype: 'breast',
        notes: '起床后胃口不错'
      },
      {
        id: `milk-noon-${day}`,
        type: 'feeding',
        timestamp: createDate(day, 11, 35),
        amount: Math.round(baseMilk * 0.28),
        subtype: 'bottle',
        notes: '午睡前补奶'
      },
      {
        id: `milk-afternoon-${day}`,
        type: 'feeding',
        timestamp: createDate(day, 15, 10),
        amount: Math.round(baseMilk * 0.24),
        subtype: 'formula',
        notes: '下午奶量平稳'
      },
      {
        id: `milk-night-${day}`,
        type: 'feeding',
        timestamp: createDate(day, 20, 20),
        amount: Math.round(baseMilk * 0.26),
        subtype: 'bottle',
        notes: '睡前一顿'
      },
      {
        id: `poop-${day}`,
        type: 'poop',
        timestamp: createDate(day, day % 2 === 0 ? 9 : 14, 18),
        poopTexture: day % 3 === 0 ? 'loose' : 'normal',
        poopColor: day % 4 === 0 ? 'green' : day % 2 === 0 ? 'yellow' : 'brown',
        poopSize: day % 3 === 1 ? 'large' : 'normal',
        notes: day % 4 === 0 ? '观察颜色变化' : '状态平稳'
      },
      {
        id: `bath-${day}`,
        type: 'bath',
        timestamp: createDate(day, 19, 35),
        amount: 12 + (day % 3) * 4,
        notes: '洗后情绪稳定'
      }
    )

    if (day <= 7) {
      events.push({
        id: `solid-${day}`,
        type: 'solid',
        timestamp: createDate(day, 12, 10),
        amount: 35 + (7 - day) * 8,
        foodName: day % 2 === 0 ? '南瓜泥' : '牛油果泥',
        isNewFood: day === 6,
        reaction: day === 6 ? '少量尝试，无明显不适' : '',
        notes: '辅食接受度不错'
      })
    }

    if (day % 2 === 0) {
      events.push({
        id: `outdoor-${day}`,
        type: 'outdoor',
        timestamp: createDate(day, 16, 40),
        amount: 35 + ((10 - day) % 4) * 12,
        location: day % 4 === 0 ? '小区花园' : '河边散步',
        notes: '外出状态活跃'
      })
    }
  })

  return events.sort((left, right) => {
    return new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime()
  })
}

export function createSeedState(): BabyCareSnapshot {
  return {
    schemaVersion: 1,
    snapshotAt: new Date().toISOString(),
    profile,
    reminders,
    events: generateSeedEvents()
  }
}
