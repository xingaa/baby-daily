<template>
  <article class="log-card">
    <div class="log-card__icon" :style="{ background: option.accent }">{{ option.shortLabel }}</div>
    <div class="log-card__content">
      <div class="log-card__header">
        <div>
          <strong>{{ option.label }} · {{ formatEventHeadline(event) }}</strong>
          <p>{{ formatTimeLabel(event.timestamp) }} · {{ formatEventSubline(event) }}</p>
        </div>
        <button type="button" class="log-card__delete" @click="$emit('delete', event.id)">删除</button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getEventTypeOption } from '@/config/baby-care'
import type { CareEvent } from '@/types/baby-care'
import { formatEventHeadline, formatEventSubline } from '@/utils/baby-care'
import { formatTimeLabel } from '@/utils/date'

const props = defineProps<{
  event: CareEvent
}>()

defineEmits<{
  (event: 'delete', id: string): void
}>()

const option = computed(() => getEventTypeOption(props.event.type))
</script>

<style scoped>
.log-card {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 24px;
}

.log-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.log-card__content {
  flex: 1;
}

.log-card__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.log-card__header strong {
  display: block;
  margin-bottom: 6px;
  font-size: 15px;
}

.log-card__header p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.5;
}

.log-card__delete {
  min-width: 48px;
  color: #c45d5d;
  font-size: 13px;
  font-weight: 700;
}
</style>
