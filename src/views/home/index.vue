<template>
  <div class="page home-page">
    <section class="home-hero">
      <div>
        <p class="home-hero__eyebrow">宝宝日常看板</p>
        <h1 class="home-hero__title">{{ store.profile.name }} 的今日状态</h1>
        <p class="home-hero__desc">
          {{ dateLabel }} · {{ ageText }} · 首页优先呈现奶量、辅食、便便与趋势。
        </p>
      </div>
      <span class="home-hero__pill">离线可用</span>
    </section>

    <InstallPromptCard />

    <section class="home-metrics">
      <SummaryCard
        title="今日奶量"
        :value="store.todayMilkTotal"
        unit="ml"
        badge="核心优先"
        :hint="milkHint"
        :footer="`目标 ${store.profile.milkTargetMl} ml`"
        :progress="milkProgress"
        accent="var(--color-milk)"
        accent-soft="rgba(126, 201, 195, 0.16)"
        featured
      />
      <SummaryCard
        title="今日辅食"
        :value="store.todaySolidTotal"
        unit="g"
        badge="第二优先"
        :hint="solidHint"
        :footer="`目标 ${store.profile.solidTargetGram} g`"
        :progress="solidProgress"
        accent="var(--color-solid)"
        accent-soft="rgba(246, 179, 125, 0.16)"
      />
    </section>

    <section class="surface-card poop-card">
      <div class="poop-card__header">
        <div>
          <h2 class="section-title">最新便便</h2>
          <p class="section-subtitle">{{ poopTimeText }}</p>
        </div>
        <span class="poop-card__tag">第三优先</span>
      </div>

      <div class="chip-row">
        <span class="soft-chip">{{ latestPoopHeadline }}</span>
        <span class="soft-chip">{{ latestPoopNotes }}</span>
      </div>
    </section>

    <TrendCard
      :labels="trendSeries.labels"
      :values="trendSeries.values"
      :metric="selectedMetric"
      :summary="trendSummary"
      @change="selectedMetric = $event"
    />

    <QuickActionPanel :actions="quickActions" @select="store.openRecordPopup" />

    <section class="surface-card recent-card">
      <div class="recent-card__header">
        <div>
          <h2 class="section-title">最近记录</h2>
          <p class="section-subtitle">帮助家人快速回看刚刚发生了什么。</p>
        </div>
      </div>

      <div class="recent-card__list">
        <div v-for="item in recentEvents" :key="item.id" class="recent-card__item">
          <span class="recent-card__dot" :style="{ background: getEventTypeOption(item.type).accent }">
            {{ getEventTypeOption(item.type).shortLabel }}
          </span>
          <div>
            <strong>{{ getEventTypeOption(item.type).label }} · {{ formatEventHeadline(item) }}</strong>
            <p>{{ formatTimeLabel(item.timestamp) }} · {{ formatEventSubline(item) }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import InstallPromptCard from '@/components/InstallPromptCard.vue'
import { EVENT_TYPE_OPTIONS, getEventTypeOption, getTrendMetricOption } from '@/config/baby-care'
import { useBabyCareStore } from '@/stores/babyCare'
import type { TrendMetric } from '@/types/baby-care'
import { formatEventHeadline, formatEventSubline, formatMetricValue } from '@/utils/baby-care'
import { formatDateLabel, formatTimeLabel, getAgeText, humanizeRelativeTime } from '@/utils/date'
import QuickActionPanel from './components/QuickActionPanel.vue'
import SummaryCard from './components/SummaryCard.vue'
import TrendCard from './components/TrendCard.vue'

const store = useBabyCareStore()
const quickActions = EVENT_TYPE_OPTIONS
const selectedMetric = ref<TrendMetric>('milk')

const dateLabel = computed(() => formatDateLabel(new Date()))
const ageText = computed(() => getAgeText(store.profile.birthDate))
const milkProgress = computed(() => Math.min((store.todayMilkTotal / store.profile.milkTargetMl) * 100, 100))
const solidProgress = computed(() =>
  Math.min((store.todaySolidTotal / store.profile.solidTargetGram) * 100, 100)
)
const milkHint = computed(() => {
  const latest = store.latestMilkEvent
  return latest ? `最近一次在 ${formatTimeLabel(latest.timestamp)}，保持当前节奏。` : '今天还没有喝奶记录。'
})
const solidHint = computed(() => {
  return store.todaySolidTotal > 0 ? '今天已经开始补充辅食，继续观察接受度。' : '今天还没有辅食记录。'
})
const poopTimeText = computed(() => humanizeRelativeTime(store.latestPoopEvent?.timestamp))
const latestPoopHeadline = computed(() => {
  return store.latestPoopEvent ? formatEventHeadline(store.latestPoopEvent) : '暂无便便记录'
})
const latestPoopNotes = computed(() => {
  return store.latestPoopEvent ? formatEventSubline(store.latestPoopEvent) : '补一条后首页会自动更新'
})
const recentEvents = computed(() => store.sortedEvents.slice(0, 3))
const trendSeries = computed(() => store.getMetricSeries(selectedMetric.value, 10))
const trendSummary = computed(() => {
  const option = getTrendMetricOption(selectedMetric.value)
  const values = trendSeries.value.values
  const average = values.reduce((sum, item) => sum + item, 0) / values.length || 0
  return `近 10 天${option.label}日均 ${formatMetricValue(selectedMetric.value, Math.round(average))}`
})
</script>

<style scoped>
.home-hero {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  padding: 22px 22px 10px;
}

.home-hero__eyebrow {
  margin: 0 0 8px;
  color: var(--color-accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.home-hero__title {
  margin: 0;
  font-size: 30px;
  line-height: 1.2;
}

.home-hero__desc {
  margin: 10px 0 0;
  color: var(--text-secondary);
  font-size: 15px;
  line-height: 1.6;
}

.home-hero__pill {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.74);
  border-radius: 999px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 700;
}

.home-metrics {
  display: grid;
  gap: 14px;
}

.poop-card,
.recent-card {
  padding: 18px;
}

.poop-card__header,
.recent-card__header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 16px;
}

.poop-card__tag {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  background: rgba(199, 154, 107, 0.14);
  border-radius: 999px;
  color: #8a5a2a;
  font-size: 12px;
  font-weight: 700;
}

.recent-card__list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.recent-card__item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.recent-card__dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.recent-card__item strong {
  display: block;
  margin-bottom: 4px;
  font-size: 15px;
}

.recent-card__item p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.5;
}
</style>
