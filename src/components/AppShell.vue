<template>
  <div class="app-shell">
    <router-view />

    <button class="quick-entry" type="button" @click="careStore.openRecordPopup()">
      <span class="quick-entry__plus">+</span>
      <span class="quick-entry__label">记录</span>
    </button>

    <van-tabbar route fixed placeholder safe-area-inset-bottom>
      <van-tabbar-item replace to="/" icon="wap-home-o">首页</van-tabbar-item>
      <van-tabbar-item replace to="/logs" icon="notes-o">记录</van-tabbar-item>
      <van-tabbar-item replace to="/trends" icon="chart-trending-o">趋势</van-tabbar-item>
      <van-tabbar-item replace to="/profile" icon="contact-o">我的</van-tabbar-item>
    </van-tabbar>

    <RecordEntryPopup />
  </div>
</template>

<script setup lang="ts">
import { useBabyCareStore } from '@/stores/babyCare'
import RecordEntryPopup from './RecordEntryPopup.vue'

const careStore = useBabyCareStore()
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
}

.quick-entry {
  position: fixed;
  right: 18px;
  bottom: calc(82px + env(safe-area-inset-bottom));
  z-index: 12;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 56px;
  padding: 0 18px;
  background: linear-gradient(135deg, var(--color-accent), #f7b37d);
  border-radius: 999px;
  box-shadow: 0 18px 36px rgba(240, 147, 122, 0.28);
  color: #fffdfb;
}

.quick-entry__plus {
  font-size: 24px;
  font-weight: 300;
  line-height: 1;
}

.quick-entry__label {
  font-size: 15px;
  font-weight: 700;
}
</style>
