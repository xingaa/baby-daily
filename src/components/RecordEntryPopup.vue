<template>
  <van-popup v-model:show="popupVisible" round position="bottom" teleport="body">
    <div class="entry-popup">
      <div class="entry-popup__handle"></div>
      <div class="entry-popup__header">
        <div>
          <p class="entry-popup__eyebrow">快速记录</p>
          <h2 class="entry-popup__title">新增一条宝宝日常</h2>
        </div>
        <button type="button" class="entry-popup__close" @click="popupVisible = false">关闭</button>
      </div>

      <div class="type-pills">
        <button
          v-for="item in eventTypeOptions"
          :key="item.type"
          type="button"
          class="type-pill"
          :class="{ 'type-pill--active': item.type === activeType }"
          :style="{ '--pill-accent': item.accent, '--pill-background': item.softBackground }"
          @click="switchType(item.type)"
        >
          <span class="type-pill__dot">{{ item.shortLabel }}</span>
          <span>{{ item.label }}</span>
        </button>
      </div>

      <form class="entry-form" @submit.prevent="submitRecord">
        <div class="field-card">
          <label class="field-label" for="event-time">记录时间</label>
          <input id="event-time" v-model="form.timestampInput" class="field-input" type="datetime-local" />
        </div>

        <template v-if="activeType === 'feeding'">
          <div class="field-inline">
            <div class="field-card">
              <label class="field-label" for="feed-amount">奶量 (ml)</label>
              <input
                id="feed-amount"
                v-model.number="form.amount"
                class="field-input"
                inputmode="numeric"
                min="0"
                step="10"
                type="number"
              />
            </div>
            <div class="field-card">
              <label class="field-label" for="feed-method">喂养方式</label>
              <select id="feed-method" v-model="form.subtype" class="field-select">
                <option v-for="item in feedingMethodOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </div>
          </div>
        </template>

        <template v-else-if="activeType === 'solid'">
          <div class="field-inline">
            <div class="field-card">
              <label class="field-label" for="solid-amount">辅食量 (g)</label>
              <input
                id="solid-amount"
                v-model.number="form.amount"
                class="field-input"
                inputmode="numeric"
                min="0"
                step="5"
                type="number"
              />
            </div>
            <div class="field-card">
              <label class="field-label" for="solid-food">食材名称</label>
              <input id="solid-food" v-model.trim="form.foodName" class="field-input" placeholder="如：南瓜泥" type="text" />
            </div>
          </div>
          <div class="field-card">
            <label class="field-label" for="solid-reaction">宝宝反应</label>
            <input
              id="solid-reaction"
              v-model.trim="form.reaction"
              class="field-input"
              placeholder="如：接受度不错、无过敏"
              type="text"
            />
          </div>
          <label class="toggle-card">
            <span>
              <strong>新食材观察</strong>
              <small>适合第一次尝试的辅食</small>
            </span>
            <van-switch v-model="form.isNewFood" size="22" />
          </label>
        </template>

        <template v-else-if="activeType === 'poop'">
          <div class="field-inline">
            <div class="field-card">
              <label class="field-label" for="poop-texture">性状</label>
              <select id="poop-texture" v-model="form.poopTexture" class="field-select">
                <option v-for="item in poopTextureOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </div>
            <div class="field-card">
              <label class="field-label" for="poop-color">颜色</label>
              <select id="poop-color" v-model="form.poopColor" class="field-select">
                <option v-for="item in poopColorOptions" :key="item.value" :value="item.value">
                  {{ item.label }}
                </option>
              </select>
            </div>
          </div>
          <div class="field-card">
            <label class="field-label" for="poop-size">量级</label>
            <select id="poop-size" v-model="form.poopSize" class="field-select">
              <option v-for="item in poopSizeOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </div>
        </template>

        <template v-else-if="activeType === 'outdoor'">
          <div class="field-inline">
            <div class="field-card">
              <label class="field-label" for="outdoor-duration">户外时长 (分钟)</label>
              <input
                id="outdoor-duration"
                v-model.number="form.amount"
                class="field-input"
                inputmode="numeric"
                min="0"
                step="5"
                type="number"
              />
            </div>
            <div class="field-card">
              <label class="field-label" for="outdoor-location">地点</label>
              <input id="outdoor-location" v-model.trim="form.location" class="field-input" placeholder="如：小区花园" type="text" />
            </div>
          </div>
        </template>

        <template v-else-if="activeType === 'bath'">
          <div class="field-card">
            <label class="field-label" for="bath-duration">洗澡时长 (分钟)</label>
            <input
              id="bath-duration"
              v-model.number="form.amount"
              class="field-input"
              inputmode="numeric"
              min="0"
              step="1"
              type="number"
            />
          </div>
        </template>

        <div class="field-card">
          <label class="field-label" for="notes">备注</label>
          <textarea
            id="notes"
            v-model.trim="form.notes"
            class="field-textarea"
            placeholder="记录当时状态、补充观察或家人的备注"
          ></textarea>
        </div>

        <div class="entry-form__actions">
          <van-button block round size="large" type="primary" native-type="submit">
            保存记录
          </van-button>
        </div>
      </form>
    </div>
  </van-popup>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { showFailToast, showSuccessToast } from 'vant'
import {
  EVENT_TYPE_OPTIONS,
  FEEDING_METHOD_OPTIONS,
  POOP_COLOR_OPTIONS,
  POOP_SIZE_OPTIONS,
  POOP_TEXTURE_OPTIONS
} from '@/config/baby-care'
import { useBabyCareStore } from '@/stores/babyCare'
import type { EventType, FeedingMethod, PoopColor, PoopSize, PoopTexture } from '@/types/baby-care'
import { formatDateTimeInput, parseDateTimeInput } from '@/utils/date'

interface RecordFormState {
  timestampInput: string
  amount: number
  notes: string
  subtype: FeedingMethod
  foodName: string
  isNewFood: boolean
  reaction: string
  poopTexture: PoopTexture
  poopColor: PoopColor
  poopSize: PoopSize
  location: string
}

const careStore = useBabyCareStore()
const eventTypeOptions = EVENT_TYPE_OPTIONS
const feedingMethodOptions = FEEDING_METHOD_OPTIONS
const poopTextureOptions = POOP_TEXTURE_OPTIONS
const poopColorOptions = POOP_COLOR_OPTIONS
const poopSizeOptions = POOP_SIZE_OPTIONS

const activeType = computed<EventType>({
  get: () => careStore.recordPopup.presetType,
  set: (value) => {
    careStore.recordPopup.presetType = value
  }
})

const popupVisible = computed({
  get: () => careStore.recordPopup.visible,
  set: (value: boolean) => {
    if (value) {
      careStore.openRecordPopup(activeType.value)
    } else {
      careStore.closeRecordPopup()
    }
  }
})

function createDefaultForm(): RecordFormState {
  return {
    timestampInput: formatDateTimeInput(new Date()),
    amount: 0,
    notes: '',
    subtype: 'bottle',
    foodName: '',
    isNewFood: false,
    reaction: '',
    poopTexture: 'normal',
    poopColor: 'yellow',
    poopSize: 'normal',
    location: ''
  }
}

const form = reactive<RecordFormState>(createDefaultForm())

function resetForm() {
  Object.assign(form, createDefaultForm())
}

watch(
  () => careStore.recordPopup.visible,
  (visible) => {
    if (visible) {
      resetForm()
    }
  }
)

function switchType(type: EventType) {
  activeType.value = type
}

function validateForm() {
  if (!form.timestampInput) {
    showFailToast('请选择记录时间')
    return false
  }

  if (activeType.value !== 'poop' && form.amount <= 0) {
    showFailToast('请填写有效的数值')
    return false
  }

  return true
}

/**
 * 将表单状态映射为统一的事件结构，供首页统计、日志和趋势图共用。
 */
function submitRecord() {
  if (!validateForm()) {
    return
  }

  const payload = {
    type: activeType.value,
    timestamp: parseDateTimeInput(form.timestampInput),
    notes: form.notes
  }

  if (activeType.value === 'feeding') {
    careStore.addRecord({
      ...payload,
      amount: form.amount,
      subtype: form.subtype
    })
  }

  if (activeType.value === 'solid') {
    careStore.addRecord({
      ...payload,
      amount: form.amount,
      foodName: form.foodName,
      isNewFood: form.isNewFood,
      reaction: form.reaction
    })
  }

  if (activeType.value === 'poop') {
    careStore.addRecord({
      ...payload,
      poopTexture: form.poopTexture,
      poopColor: form.poopColor,
      poopSize: form.poopSize
    })
  }

  if (activeType.value === 'outdoor') {
    careStore.addRecord({
      ...payload,
      amount: form.amount,
      location: form.location
    })
  }

  if (activeType.value === 'bath') {
    careStore.addRecord({
      ...payload,
      amount: form.amount
    })
  }

  showSuccessToast('已保存记录')
  resetForm()
}
</script>

<style scoped>
.entry-popup {
  max-height: 88vh;
  overflow-y: auto;
  padding: 10px 18px calc(24px + env(safe-area-inset-bottom));
  background:
    radial-gradient(circle at top right, rgba(126, 201, 195, 0.16), transparent 25%),
    linear-gradient(180deg, #fffdf9, #fff6ef);
}

.entry-popup__handle {
  width: 48px;
  height: 5px;
  margin: 2px auto 18px;
  background: rgba(52, 64, 84, 0.12);
  border-radius: 999px;
}

.entry-popup__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.entry-popup__eyebrow {
  margin: 0 0 6px;
  color: var(--color-accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.entry-popup__title {
  margin: 0;
  font-size: 24px;
  line-height: 1.3;
}

.entry-popup__close {
  min-width: 56px;
  min-height: 36px;
  padding: 0 12px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 14px;
  color: var(--text-secondary);
}

.type-pills {
  display: grid;
  gap: 10px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 18px 0 20px;
}

.type-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 54px;
  padding: 0 12px;
  background: rgba(255, 255, 255, 0.76);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 20px;
  color: var(--text-secondary);
}

.type-pill--active {
  background: var(--pill-background);
  border-color: transparent;
  color: var(--text-primary);
}

.type-pill__dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--pill-accent);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.entry-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toggle-card {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 16px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 20px;
}

.toggle-card strong {
  display: block;
  margin-bottom: 4px;
  font-size: 15px;
}

.toggle-card small {
  color: var(--text-secondary);
  font-size: 12px;
}

.entry-form__actions {
  margin-top: 6px;
}
</style>
