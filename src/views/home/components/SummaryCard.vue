<template>
  <article class="summary-card" :class="{ 'summary-card--featured': featured }">
    <div class="summary-card__top">
      <div>
        <p class="summary-card__label">{{ title }}</p>
        <h3 class="summary-card__value">
          {{ value }}
          <span class="summary-card__unit">{{ unit }}</span>
        </h3>
      </div>
      <span class="summary-card__badge" :style="{ background: accentSoft, color: accent }">
        {{ badge }}
      </span>
    </div>

    <p class="summary-card__hint">{{ hint }}</p>

    <div class="summary-card__progress">
      <div class="summary-card__progress-fill" :style="{ width: `${progress}%`, background: accent }"></div>
    </div>

    <div class="summary-card__footer">
      <span>{{ footer }}</span>
      <span>{{ Math.round(progress) }}%</span>
    </div>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  value: string | number
  unit: string
  badge: string
  hint: string
  footer: string
  progress: number
  accent: string
  accentSoft: string
  featured?: boolean
}>()
</script>

<style scoped>
.summary-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 26px;
  box-shadow: var(--shadow-soft);
}

.summary-card--featured {
  background:
    radial-gradient(circle at top right, rgba(126, 201, 195, 0.18), transparent 30%),
    rgba(255, 255, 255, 0.92);
}

.summary-card__top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.summary-card__label {
  margin: 0 0 10px;
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
}

.summary-card__value {
  margin: 0;
  font-size: 32px;
  line-height: 1;
}

.summary-card__unit {
  margin-left: 4px;
  color: var(--text-secondary);
  font-size: 15px;
  font-weight: 600;
}

.summary-card__badge {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.summary-card__hint {
  margin: 0;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.5;
}

.summary-card__progress {
  overflow: hidden;
  width: 100%;
  height: 10px;
  background: rgba(52, 64, 84, 0.08);
  border-radius: 999px;
}

.summary-card__progress-fill {
  height: 100%;
  border-radius: inherit;
}

.summary-card__footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--text-secondary);
  font-size: 13px;
}
</style>
