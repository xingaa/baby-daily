<template>
  <div class="page trends-page">
    <section class="trends-hero">
      <h1 class="trends-hero__title">趋势分析</h1>
      <p class="trends-hero__desc">围绕近 10 天行为变化，帮助家人观察节奏是否稳定。</p>
    </section>

    <section class="surface-card trend-panel">
      <div class="chip-row">
        <button
          v-for="item in metricOptions"
          :key="item.metric"
          type="button"
          class="metric-chip"
          :class="{ 'metric-chip--active': item.metric === selectedMetric }"
          @click="selectedMetric = item.metric"
        >
          {{ item.label }}
        </button>
      </div>

      <div class="trend-panel__stats">
        <div class="trend-panel__stat">
          <span>近 10 天均值</span>
          <strong>{{ averageText }}</strong>
        </div>
        <div class="trend-panel__stat">
          <span>最高峰值</span>
          <strong>{{ peakText }}</strong>
        </div>
      </div>

      <CareTrendChart
        :labels="series.labels"
        :values="series.values"
        :color="activeOption.accent"
        :unit="activeOption.unit"
      />
    </section>

    <section class="surface-card insight-card">
      <h2 class="section-title">整体观察</h2>
      <div class="metric-grid insight-grid">
        <div class="insight-grid__item">
          <strong>{{ milkAverage }}</strong>
          <span>奶量日均</span>
        </div>
        <div class="insight-grid__item">
          <strong>{{ solidAverage }}</strong>
          <span>辅食日均</span>
        </div>
        <div class="insight-grid__item">
          <strong>{{ poopAverage }}</strong>
          <span>便便日均</span>
        </div>
        <div class="insight-grid__item">
          <strong>{{ outdoorAverage }}</strong>
          <span>户外日均</span>
        </div>
      </div>
    </section>

    <section class="surface-card notes-card">
      <h2 class="section-title">照护建议提示</h2>
      <ul class="notes-card__list">
        <li>如果某天奶量明显偏低，可以对照当天户外或洗澡时间查看是否影响进食节奏。</li>
        <li>新食材建议连续观察 2-3 天，并在辅食记录里补充反应。</li>
        <li>便便频次和颜色变化适合放在同一时间轴上看，更容易发现异常波动。</li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CareTrendChart from '@/components/CareTrendChart.vue'
import { TREND_METRIC_OPTIONS, getTrendMetricOption } from '@/config/baby-care'
import { useBabyCareStore } from '@/stores/babyCare'
import type { TrendMetric } from '@/types/baby-care'
import { formatMetricValue } from '@/utils/baby-care'

const store = useBabyCareStore()
const metricOptions = TREND_METRIC_OPTIONS
const selectedMetric = ref<TrendMetric>('milk')

const activeOption = computed(() => getTrendMetricOption(selectedMetric.value))
const series = computed(() => store.getMetricSeries(selectedMetric.value, 10))
const averageText = computed(() => {
  const total = series.value.values.reduce((sum, item) => sum + item, 0)
  return formatMetricValue(selectedMetric.value, Math.round(total / series.value.values.length || 0))
})
const peakText = computed(() => {
  return formatMetricValue(selectedMetric.value, Math.max(...series.value.values, 0))
})

const recentDaily = computed(() => store.dailyAggregates.slice(-10))
const milkAverage = computed(() => {
  const value = recentDaily.value.reduce((sum, item) => sum + item.milk, 0) / recentDaily.value.length || 0
  return `${Math.round(value)} ml`
})
const solidAverage = computed(() => {
  const value = recentDaily.value.reduce((sum, item) => sum + item.solid, 0) / recentDaily.value.length || 0
  return `${Math.round(value)} g`
})
const poopAverage = computed(() => {
  const value = recentDaily.value.reduce((sum, item) => sum + item.poop, 0) / recentDaily.value.length || 0
  return `${value.toFixed(1)} 次`
})
const outdoorAverage = computed(() => {
  const value = recentDaily.value.reduce((sum, item) => sum + item.outdoor, 0) / recentDaily.value.length || 0
  return `${Math.round(value)} 分钟`
})
</script>

<style scoped>
.trends-hero__title {
  margin: 0;
  font-size: 28px;
}

.trends-hero__desc {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.trend-panel,
.insight-card,
.notes-card {
  padding: 18px;
}

.metric-chip {
  min-height: 38px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.74);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 999px;
  color: var(--text-secondary);
}

.metric-chip--active {
  background: rgba(52, 64, 84, 0.92);
  color: #fff;
}

.trend-panel__stats {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 16px 0;
}

.trend-panel__stat {
  padding: 16px;
  background: rgba(255, 255, 255, 0.78);
  border-radius: 22px;
}

.trend-panel__stat span {
  display: block;
  margin-bottom: 8px;
  color: var(--text-secondary);
  font-size: 13px;
}

.trend-panel__stat strong,
.insight-grid__item strong {
  font-size: 24px;
}

.insight-grid {
  margin-top: 16px;
}

.insight-grid__item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.78);
  border-radius: 22px;
}

.insight-grid__item span {
  color: var(--text-secondary);
  font-size: 13px;
}

.notes-card__list {
  margin: 16px 0 0;
  padding-left: 18px;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.8;
}
</style>
