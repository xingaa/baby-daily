<template>
  <div class="page logs-page">
    <section class="logs-hero">
      <div>
        <h1 class="logs-hero__title">记录时间线</h1>
        <p class="logs-hero__desc">从今天往回看，适合多看护人接力补录与回查。</p>
      </div>
      <button type="button" class="logs-hero__button" @click="store.openRecordPopup()">新增</button>
    </section>

    <section class="surface-card filter-card">
      <div class="chip-row">
        <button
          v-for="item in filterOptions"
          :key="item.value"
          type="button"
          class="filter-chip"
          :class="{ 'filter-chip--active': activeFilter === item.value }"
          @click="activeFilter = item.value"
        >
          {{ item.label }}
        </button>
      </div>
    </section>

    <section class="surface-card summary-card">
      <div class="metric-grid">
        <div class="summary-item">
          <strong>{{ store.todayEvents.length }}</strong>
          <span>今日总记录</span>
        </div>
        <div class="summary-item">
          <strong>{{ store.todayMilkTotal }} ml</strong>
          <span>今日奶量</span>
        </div>
        <div class="summary-item">
          <strong>{{ store.todaySolidTotal }} g</strong>
          <span>今日辅食</span>
        </div>
        <div class="summary-item">
          <strong>{{ store.todayOutdoorMinutes }} 分钟</strong>
          <span>今日户外</span>
        </div>
      </div>
    </section>

    <section v-for="group in filteredGroups" :key="group.dateKey" class="surface-card log-group">
      <div class="log-group__header">
        <h2 class="section-title">{{ group.label }}</h2>
        <span>{{ group.items.length }} 条</span>
      </div>

      <div class="log-group__list">
        <EventLogCard v-for="item in group.items" :key="item.id" :event="item" @delete="confirmDelete" />
      </div>
    </section>

    <van-empty v-if="!filteredGroups.length" description="当前筛选下还没有记录" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { showConfirmDialog, showSuccessToast } from 'vant'
import { useBabyCareStore } from '@/stores/babyCare'
import EventLogCard from './components/EventLogCard.vue'

const store = useBabyCareStore()
const activeFilter = ref<'all' | 'today' | 'threeDays'>('all')

const filterOptions = [
  { label: '全部', value: 'all' as const },
  { label: '今天', value: 'today' as const },
  { label: '近 3 天', value: 'threeDays' as const }
]

const filteredGroups = computed(() => {
  if (activeFilter.value === 'all') {
    return store.logGroups
  }

  if (activeFilter.value === 'today') {
    return store.logGroups.filter((item) => item.label === '今天')
  }

  return store.logGroups.slice(0, 3)
})

async function confirmDelete(id: string) {
  try {
    await showConfirmDialog({
      title: '删除记录',
      message: '删除后首页汇总和趋势会同步更新，确认继续吗？'
    })
    store.removeRecord(id)
    showSuccessToast('记录已删除')
  } catch {
    return
  }
}
</script>

<style scoped>
.logs-hero,
.log-group__header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
}

.logs-hero__title {
  margin: 0;
  font-size: 28px;
  line-height: 1.2;
}

.logs-hero__desc {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.logs-hero__button {
  min-height: 44px;
  padding: 0 16px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 16px;
  color: var(--text-primary);
  font-weight: 700;
}

.filter-card,
.summary-card,
.log-group {
  padding: 18px;
}

.filter-chip {
  min-height: 38px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.76);
  border: 1px solid rgba(52, 64, 84, 0.08);
  border-radius: 999px;
  color: var(--text-secondary);
}

.filter-chip--active {
  background: rgba(52, 64, 84, 0.92);
  color: #fff;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.78);
  border-radius: 22px;
}

.summary-item strong {
  font-size: 22px;
}

.summary-item span {
  color: var(--text-secondary);
  font-size: 13px;
}

.log-group__header {
  margin-bottom: 16px;
}

.log-group__header span {
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 700;
}

.log-group__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
