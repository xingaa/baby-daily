<template>
  <section class="surface-card trend-card">
    <div class="trend-card__header">
      <div>
        <h2 class="section-title">近 10 天趋势</h2>
        <p class="section-subtitle">{{ summary }}</p>
      </div>
      <span class="trend-card__badge">{{ activeOption.label }}</span>
    </div>

    <div class="chip-row trend-card__switches">
      <button
        v-for="item in metricOptions"
        :key="item.metric"
        type="button"
        class="trend-card__switch"
        :class="{ 'trend-card__switch--active': item.metric === metric }"
        @click="$emit('change', item.metric)"
      >
        {{ item.label }}
      </button>
    </div>

    <CareTrendChart :labels="labels" :values="values" :color="activeOption.accent" :unit="activeOption.unit" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import CareTrendChart from '@/components/CareTrendChart.vue'
import { TREND_METRIC_OPTIONS } from '@/config/baby-care'
import type { TrendMetric } from '@/types/baby-care'

const props = defineProps<{
  labels: string[]
  values: number[]
  metric: TrendMetric
  summary: string
}>()

defineEmits<{
  (event: 'change', metric: TrendMetric): void
}>()

const metricOptions = TREND_METRIC_OPTIONS
const activeOption = computed(() => {
  return metricOptions.find((item) => item.metric === props.metric) ?? metricOptions[0]
})
</script>

<style scoped>
.trend-card {
  padding: 18px;
}

.trend-card__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.trend-card__badge {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 999px;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 700;
}

.trend-card__switches {
  margin: 16px 0 8px;
}

.trend-card__switch {
  min-height: 38px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 999px;
  color: var(--text-secondary);
}

.trend-card__switch--active {
  background: rgba(52, 64, 84, 0.92);
  color: #fff;
}
</style>
