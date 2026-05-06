<template>
  <div class="page profile-page">
    <section class="profile-hero">
      <h1 class="profile-hero__title">家庭与设置</h1>
      <p class="profile-hero__desc">这版先以本地持久化为主，后续接云同步和家庭协作会比较顺滑。</p>
    </section>

    <section class="surface-card profile-card">
      <div class="profile-card__header">
        <h2 class="section-title">宝宝档案</h2>
        <p class="section-subtitle">用于首页目标值和趋势判断。</p>
      </div>

      <div class="field-card">
        <label class="field-label" for="baby-name">宝宝昵称</label>
        <input id="baby-name" v-model.trim="profileDraft.name" class="field-input" type="text" />
      </div>

      <div class="field-inline">
        <div class="field-card">
          <label class="field-label" for="milk-target">奶量目标 (ml)</label>
          <input id="milk-target" v-model.number="profileDraft.milkTargetMl" class="field-input" inputmode="numeric" type="number" />
        </div>
        <div class="field-card">
          <label class="field-label" for="solid-target">辅食目标 (g)</label>
          <input id="solid-target" v-model.number="profileDraft.solidTargetGram" class="field-input" inputmode="numeric" type="number" />
        </div>
      </div>

      <div class="field-card">
        <label class="field-label" for="caregiver">照护成员</label>
        <input id="caregiver" v-model.trim="profileDraft.caregiver" class="field-input" type="text" />
      </div>

      <van-button block round size="large" type="primary" @click="saveProfile">保存档案</van-button>
    </section>

    <section class="surface-card profile-card">
      <div class="profile-card__header">
        <h2 class="section-title">提醒偏好</h2>
        <p class="section-subtitle">当前版本先保留提醒参数和通知权限入口。</p>
      </div>

      <div class="field-inline">
        <div class="field-card">
          <label class="field-label" for="feed-interval">喂奶提醒间隔 (分钟)</label>
          <input id="feed-interval" v-model.number="reminderDraft.feedIntervalMinutes" class="field-input" inputmode="numeric" type="number" />
        </div>
        <div class="field-card">
          <label class="field-label" for="summary-time">每日总结时间</label>
          <input id="summary-time" v-model="reminderDraft.summaryTime" class="field-input" type="time" />
        </div>
      </div>

      <label class="notify-toggle">
        <span>
          <strong>新食材观察提醒</strong>
          <small>用于第一次添加辅食后的重点观察</small>
        </span>
        <van-switch v-model="reminderDraft.newFoodObservationEnabled" size="22" />
      </label>

      <div class="profile-card__actions">
        <van-button round type="primary" @click="saveReminders">保存提醒</van-button>
        <van-button round plain type="primary" @click="requestNotificationPermission">
          开启通知权限
        </van-button>
      </div>
    </section>

    <section class="surface-card profile-card">
      <div class="profile-card__header">
        <h2 class="section-title">数据管理</h2>
        <p class="section-subtitle">方便演示、试用和重新开始记录。</p>
      </div>

      <div class="sync-callout">
        <strong>Neon 手动云同步</strong>
        <p>默认只保存在当前设备，只有你主动点击上传或下载时，才会访问云端数据库。</p>
      </div>

      <div class="field-card">
        <label class="field-label" for="sync-id">同步空间 ID</label>
        <input
          id="sync-id"
          v-model.trim="cloudSyncDraft.syncId"
          class="field-input"
          type="text"
          placeholder="例如 guoguo-family"
        />
      </div>

      <div class="field-card">
        <label class="field-label" for="sync-secret">同步口令</label>
        <input
          id="sync-secret"
          v-model.trim="cloudSyncDraft.syncSecret"
          class="field-input"
          type="password"
          placeholder="用于保护云端数据读写"
        />
      </div>

      <div class="field-card">
        <label class="field-label" for="device-label">设备名称</label>
        <input
          id="device-label"
          v-model.trim="cloudSyncDraft.deviceLabel"
          class="field-input"
          type="text"
          placeholder="例如 妈妈手机"
        />
      </div>

      <div class="sync-meta">
        <div class="sync-meta__item">
          <span>最近上传</span>
          <strong>{{ formatDateTimeLabel(store.cloudSync.lastUploadedAt) }}</strong>
        </div>
        <div class="sync-meta__item">
          <span>最近拉取</span>
          <strong>{{ formatDateTimeLabel(store.cloudSync.lastDownloadedAt) }}</strong>
        </div>
        <div class="sync-meta__item">
          <span>云端更新时间</span>
          <strong>{{ formatDateTimeLabel(store.cloudSync.lastRemoteUpdatedAt) }}</strong>
        </div>
        <div class="sync-meta__item">
          <span>最近上传设备</span>
          <strong>{{ store.cloudSync.lastRemoteDeviceLabel || '暂无记录' }}</strong>
        </div>
      </div>

      <div class="profile-card__actions">
        <van-button round plain type="primary" @click="saveCloudSyncSettings">
          保存同步信息
        </van-button>
        <van-button round type="primary" :loading="uploading" @click="uploadToCloud">
          上传本地到 Neon
        </van-button>
        <van-button round plain type="success" :loading="downloading" @click="downloadFromCloud">
          从 Neon 拉回本地
        </van-button>
      </div>

      <div class="profile-card__actions">
        <van-button round plain type="primary" @click="restoreDemoData">恢复示例数据</van-button>
        <van-button round plain type="danger" @click="clearRecords">清空全部记录</van-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { showConfirmDialog, showSuccessToast, showToast } from 'vant'
import { useBabyCareStore } from '@/stores/babyCare'
import { pullSnapshotFromCloud, uploadSnapshotToCloud } from '@/utils/cloud-sync'
import { formatDateTimeLabel } from '@/utils/date'

const store = useBabyCareStore()
const uploading = ref(false)
const downloading = ref(false)

const profileDraft = reactive({
  ...store.profile
})

const reminderDraft = reactive({
  ...store.reminders
})

const cloudSyncDraft = reactive({
  ...store.cloudSync
})

watch(
  () => store.profile,
  (value) => {
    Object.assign(profileDraft, value)
  },
  { deep: true }
)

watch(
  () => store.reminders,
  (value) => {
    Object.assign(reminderDraft, value)
  },
  { deep: true }
)

watch(
  () => store.cloudSync,
  (value) => {
    Object.assign(cloudSyncDraft, value)
  },
  { deep: true }
)

function saveProfile() {
  store.updateProfile(profileDraft)
  showSuccessToast('宝宝档案已保存')
}

function saveReminders() {
  store.updateReminders(reminderDraft)
  showSuccessToast('提醒偏好已保存')
}

function persistCloudSyncDraft() {
  store.updateCloudSync({
    ...cloudSyncDraft,
    deviceLabel: cloudSyncDraft.deviceLabel.trim() || '当前设备'
  })
  Object.assign(cloudSyncDraft, store.cloudSync)
}

function getSyncCredentials() {
  const syncId = cloudSyncDraft.syncId.trim()
  const syncSecret = cloudSyncDraft.syncSecret.trim()
  const deviceLabel = cloudSyncDraft.deviceLabel.trim() || '当前设备'

  if (!syncId || !syncSecret) {
    showToast('请先填写同步空间 ID 和同步口令')
    return null
  }

  return { syncId, syncSecret, deviceLabel }
}

function saveCloudSyncSettings() {
  persistCloudSyncDraft()
  showSuccessToast('云同步信息已保存在当前设备')
}

async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    showToast('当前浏览器暂不支持通知')
    return
  }

  const result = await Notification.requestPermission()
  showToast(result === 'granted' ? '通知权限已开启' : '通知权限未开启')
}

async function restoreDemoData() {
  try {
    await showConfirmDialog({
      title: '恢复示例数据',
      message: '这会覆盖当前的本地记录，确认继续吗？'
    })
    store.resetDemoData()
    Object.assign(profileDraft, store.profile)
    Object.assign(reminderDraft, store.reminders)
    showSuccessToast('示例数据已恢复')
  } catch {
    return
  }
}

async function clearRecords() {
  try {
    await showConfirmDialog({
      title: '清空全部记录',
      message: '操作后无法撤回，是否确认清空？'
    })
    store.clearAllRecords()
    showSuccessToast('记录已清空')
  } catch {
    return
  }
}

async function uploadToCloud() {
  const credentials = getSyncCredentials()
  if (!credentials) {
    return
  }

  uploading.value = true
  try {
    persistCloudSyncDraft()
    const result = await uploadSnapshotToCloud(credentials, store.createSnapshot())
    store.markCloudUpload(result)
    Object.assign(cloudSyncDraft, store.cloudSync)
    showSuccessToast(`已上传 ${result.eventCount} 条记录到 Neon`)
  } catch (error) {
    showToast(error instanceof Error ? error.message : '上传失败，请稍后重试')
  } finally {
    uploading.value = false
  }
}

async function downloadFromCloud() {
  const credentials = getSyncCredentials()
  if (!credentials) {
    return
  }

  try {
    await showConfirmDialog({
      title: '从 Neon 拉回本地',
      message: '云端数据会覆盖当前本地记录，确认继续吗？'
    })
  } catch {
    return
  }

  downloading.value = true
  try {
    persistCloudSyncDraft()
    const result = await pullSnapshotFromCloud(credentials)
    store.applySnapshot(result.snapshot)
    store.markCloudDownload(result)
    Object.assign(profileDraft, store.profile)
    Object.assign(reminderDraft, store.reminders)
    Object.assign(cloudSyncDraft, store.cloudSync)
    showSuccessToast(`已从 Neon 拉回 ${result.eventCount} 条记录`)
  } catch (error) {
    showToast(error instanceof Error ? error.message : '同步失败，请稍后重试')
  } finally {
    downloading.value = false
  }
}
</script>

<style scoped>
.profile-hero__title {
  margin: 0;
  font-size: 28px;
}

.profile-hero__desc {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.profile-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
}

.profile-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.sync-callout {
  padding: 16px;
  background: linear-gradient(135deg, rgba(126, 201, 195, 0.16), rgba(240, 147, 122, 0.12));
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 22px;
}

.sync-callout strong {
  display: block;
  font-size: 15px;
}

.sync-callout p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.sync-meta {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.sync-meta__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  background: rgba(255, 255, 255, 0.74);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 20px;
}

.sync-meta__item span {
  color: var(--text-secondary);
  font-size: 12px;
}

.sync-meta__item strong {
  font-size: 14px;
  line-height: 1.5;
}

.notify-toggle {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 16px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 20px;
}

.notify-toggle strong {
  display: block;
  margin-bottom: 4px;
  font-size: 15px;
}

.notify-toggle small {
  color: var(--text-secondary);
  font-size: 12px;
}

@media (max-width: 360px) {
  .sync-meta {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
