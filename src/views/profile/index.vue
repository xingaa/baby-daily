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

      <div class="profile-card__actions">
        <van-button round plain type="primary" @click="restoreDemoData">恢复示例数据</van-button>
        <van-button round plain type="danger" @click="clearRecords">清空全部记录</van-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { showConfirmDialog, showSuccessToast, showToast } from 'vant'
import { useBabyCareStore } from '@/stores/babyCare'

const store = useBabyCareStore()

const profileDraft = reactive({
  ...store.profile
})

const reminderDraft = reactive({
  ...store.reminders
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

function saveProfile() {
  store.updateProfile(profileDraft)
  showSuccessToast('宝宝档案已保存')
}

function saveReminders() {
  store.updateReminders(reminderDraft)
  showSuccessToast('提醒偏好已保存')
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
</style>
