<template>
  <section class="surface-card quick-panel">
    <div class="quick-panel__header">
      <div>
        <h2 class="section-title">快速记录</h2>
        <p class="section-subtitle">把高频动作放在一屏内，适合单手快速补录。</p>
      </div>
    </div>

    <div class="quick-panel__grid">
      <button
        v-for="item in actions"
        :key="item.type"
        type="button"
        class="quick-panel__item"
        :style="{ '--item-background': item.softBackground, '--item-accent': item.accent }"
        @click="$emit('select', item.type)"
      >
        <span class="quick-panel__dot">{{ item.shortLabel }}</span>
        <strong>{{ item.label }}</strong>
        <small>{{ item.description }}</small>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { EventType } from '@/types/baby-care'

defineProps<{
  actions: Array<{
    type: EventType
    label: string
    shortLabel: string
    description: string
    accent: string
    softBackground: string
  }>
}>()

defineEmits<{
  (event: 'select', type: EventType): void
}>()
</script>

<style scoped>
.quick-panel {
  padding: 18px;
}

.quick-panel__grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 16px;
}

.quick-panel__item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  min-height: 122px;
  padding: 16px;
  background: var(--item-background);
  border-radius: 24px;
  color: var(--text-primary);
  text-align: left;
}

.quick-panel__dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  background: var(--item-accent);
  border-radius: 50%;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.quick-panel__item strong {
  font-size: 16px;
}

.quick-panel__item small {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.5;
}

@media (max-width: 360px) {
  .quick-panel__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
