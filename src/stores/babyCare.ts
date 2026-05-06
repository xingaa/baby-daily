import { computed, reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { createSeedState } from '@/mock-data/seed'
import type {
  BabyCareSnapshot,
  BabyProfile,
  CareEvent,
  CloudSyncResultMeta,
  CloudSyncSettings,
  DailyAggregate,
  EventType,
  LogGroup,
  ReminderSettings,
  StoredBabyCareState,
  TrendMetric
} from '@/types/baby-care'
import { formatDayGroupLabel, getDateKey, getRecentDateKeys, isSameDay } from '@/utils/date'

const STORAGE_KEY = 'baby-daily-pwa-state'
const CURRENT_SNAPSHOT_VERSION = 1

function sortEventsDescending(events: CareEvent[]) {
  return [...events].sort((left, right) => {
    return new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime()
  })
}

function createDefaultCloudSyncSettings(): CloudSyncSettings {
  return {
    syncId: '',
    syncSecret: '',
    deviceLabel: '',
    lastUploadedAt: null,
    lastDownloadedAt: null,
    lastRemoteUpdatedAt: null,
    lastRemoteDeviceLabel: ''
  }
}

export const useBabyCareStore = defineStore('babyCare', () => {
  const seed = createSeedState()
  const profile = ref<BabyProfile>(seed.profile)
  const reminders = ref<ReminderSettings>(seed.reminders)
  const events = ref<CareEvent[]>([])
  const cloudSync = ref<CloudSyncSettings>(createDefaultCloudSyncSettings())
  const ready = ref(false)

  const recordPopup = reactive({
    visible: false,
    presetType: 'feeding' as EventType
  })

  /**
   * 从本地存储恢复宝宝信息和记录；如果本地没有数据，则加载演示种子。
   */
  function bootstrap() {
    if (ready.value) {
      return
    }

    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as StoredBabyCareState
        profile.value = parsed.profile ?? seed.profile
        reminders.value = parsed.reminders ?? seed.reminders
        events.value = sortEventsDescending(parsed.events ?? seed.events)
        cloudSync.value = {
          ...createDefaultCloudSyncSettings(),
          ...parsed.cloudSync
        }
      } catch (error) {
        console.warn('恢复宝宝记录失败，已使用演示数据', error)
        resetDemoData()
        cloudSync.value = createDefaultCloudSyncSettings()
      }
    } else {
      resetDemoData()
    }

    ready.value = true
  }

  /**
   * 将当前状态持久化到本地存储，保证离线记录也能恢复。
   */
  function persist() {
    if (!ready.value) {
      return
    }

    const payload: StoredBabyCareState = {
      schemaVersion: CURRENT_SNAPSHOT_VERSION,
      snapshotAt: new Date().toISOString(),
      profile: profile.value,
      reminders: reminders.value,
      events: events.value,
      cloudSync: cloudSync.value
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }

  watch([profile, reminders, events, cloudSync], persist, { deep: true })

  const sortedEvents = computed(() => sortEventsDescending(events.value))
  const todayEvents = computed(() => sortedEvents.value.filter((item) => isSameDay(item.timestamp)))
  const todayMilkTotal = computed(() => {
    return todayEvents.value
      .filter((item) => item.type === 'feeding')
      .reduce((sum, item) => sum + (item.amount ?? 0), 0)
  })
  const todaySolidTotal = computed(() => {
    return todayEvents.value
      .filter((item) => item.type === 'solid')
      .reduce((sum, item) => sum + (item.amount ?? 0), 0)
  })
  const todayOutdoorMinutes = computed(() => {
    return todayEvents.value
      .filter((item) => item.type === 'outdoor')
      .reduce((sum, item) => sum + (item.amount ?? 0), 0)
  })
  const todayBathCount = computed(() => todayEvents.value.filter((item) => item.type === 'bath').length)
  const latestPoopEvent = computed(() => sortedEvents.value.find((item) => item.type === 'poop') ?? null)
  const latestMilkEvent = computed(() => sortedEvents.value.find((item) => item.type === 'feeding') ?? null)

  const dailyAggregates = computed<DailyAggregate[]>(() => {
    const map = new Map<string, DailyAggregate>()

    sortedEvents.value.forEach((item) => {
      const dateKey = getDateKey(item.timestamp)
      if (!map.has(dateKey)) {
        map.set(dateKey, {
          dateKey,
          milk: 0,
          solid: 0,
          poop: 0,
          outdoor: 0,
          bath: 0
        })
      }

      const aggregate = map.get(dateKey)!
      if (item.type === 'feeding') aggregate.milk += item.amount ?? 0
      if (item.type === 'solid') aggregate.solid += item.amount ?? 0
      if (item.type === 'poop') aggregate.poop += 1
      if (item.type === 'outdoor') aggregate.outdoor += item.amount ?? 0
      if (item.type === 'bath') aggregate.bath += item.amount ?? 0
    })

    return getRecentDateKeys(14).map((dateKey) => {
      return (
        map.get(dateKey) ?? {
          dateKey,
          milk: 0,
          solid: 0,
          poop: 0,
          outdoor: 0,
          bath: 0
        }
      )
    })
  })

  const logGroups = computed<LogGroup[]>(() => {
    const groups = new Map<string, CareEvent[]>()

    sortedEvents.value.forEach((item) => {
      const dateKey = getDateKey(item.timestamp)
      const current = groups.get(dateKey) ?? []
      current.push(item)
      groups.set(dateKey, current)
    })

    return Array.from(groups.entries()).map(([dateKey, items]) => ({
      dateKey,
      label: formatDayGroupLabel(dateKey),
      items
    }))
  })

  function openRecordPopup(type: EventType = 'feeding') {
    recordPopup.visible = true
    recordPopup.presetType = type
  }

  function closeRecordPopup() {
    recordPopup.visible = false
  }

  /**
   * 新增一条宝宝行为记录，并按时间倒序插入。
   */
  function addRecord(payload: Omit<CareEvent, 'id'>) {
    const next: CareEvent = {
      ...payload,
      id: crypto.randomUUID()
    }

    events.value = sortEventsDescending([next, ...events.value])
    closeRecordPopup()
  }

  function removeRecord(id: string) {
    events.value = events.value.filter((item) => item.id !== id)
  }

  function updateProfile(payload: Partial<BabyProfile>) {
    profile.value = { ...profile.value, ...payload }
  }

  function updateReminders(payload: Partial<ReminderSettings>) {
    reminders.value = { ...reminders.value, ...payload }
  }

  function resetDemoData() {
    const next = createSeedState()
    profile.value = next.profile
    reminders.value = next.reminders
    events.value = next.events
  }

  function clearAllRecords() {
    events.value = []
  }

  /**
   * 生成可上传到云端的完整快照，保持“本地优先、手动同步”结构。
   */
  function createSnapshot(): BabyCareSnapshot {
    return {
      schemaVersion: CURRENT_SNAPSHOT_VERSION,
      snapshotAt: new Date().toISOString(),
      profile: profile.value,
      reminders: reminders.value,
      events: sortEventsDescending(events.value)
    }
  }

  /**
   * 用外部快照覆盖当前本地数据，适用于用户主动执行的云端拉取。
   */
  function applySnapshot(snapshot: BabyCareSnapshot) {
    profile.value = snapshot.profile
    reminders.value = snapshot.reminders
    events.value = sortEventsDescending(snapshot.events)
  }

  function updateCloudSync(payload: Partial<CloudSyncSettings>) {
    cloudSync.value = {
      ...cloudSync.value,
      ...payload,
      syncId: payload.syncId?.trim() ?? cloudSync.value.syncId,
      syncSecret: payload.syncSecret?.trim() ?? cloudSync.value.syncSecret,
      deviceLabel: payload.deviceLabel?.trim() ?? cloudSync.value.deviceLabel
    }
  }

  function markCloudUpload(meta: CloudSyncResultMeta) {
    cloudSync.value = {
      ...cloudSync.value,
      lastUploadedAt: new Date().toISOString(),
      lastRemoteUpdatedAt: meta.updatedAt,
      lastRemoteDeviceLabel: meta.deviceLabel
    }
  }

  function markCloudDownload(meta: CloudSyncResultMeta) {
    cloudSync.value = {
      ...cloudSync.value,
      lastDownloadedAt: new Date().toISOString(),
      lastRemoteUpdatedAt: meta.updatedAt,
      lastRemoteDeviceLabel: meta.deviceLabel
    }
  }

  /**
   * 生成近 N 天的折线图数据，用于首页和趋势页共用。
   */
  function getMetricSeries(metric: TrendMetric, days = 10) {
    const list = dailyAggregates.value.slice(-days)
    return {
      labels: list.map((item) => item.dateKey.slice(5).replace('-', '/')),
      values: list.map((item) => item[metric])
    }
  }

  bootstrap()

  return {
    profile,
    reminders,
    events,
    cloudSync,
    recordPopup,
    sortedEvents,
    todayEvents,
    todayMilkTotal,
    todaySolidTotal,
    todayOutdoorMinutes,
    todayBathCount,
    latestPoopEvent,
    latestMilkEvent,
    dailyAggregates,
    logGroups,
    openRecordPopup,
    closeRecordPopup,
    addRecord,
    removeRecord,
    updateProfile,
    updateReminders,
    updateCloudSync,
    resetDemoData,
    clearAllRecords,
    getMetricSeries,
    createSnapshot,
    applySnapshot,
    markCloudUpload,
    markCloudDownload
  }
})
