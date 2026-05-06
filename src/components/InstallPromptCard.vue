<template>
  <section v-if="shouldShow" class="install-card surface-card">
    <div class="install-card__content">
      <div>
        <p class="install-card__eyebrow">PWA 安装建议</p>
        <h3 class="install-card__title">把应用放到主屏幕，记录会更顺手</h3>
        <p class="install-card__desc">
          <template v-if="canInstall">
            安装后可像原生应用一样打开，支持离线记录与更沉浸的全屏体验。
          </template>
          <template v-else>
            在 iPhone 上可点浏览器分享菜单，再选择“添加到主屏幕”。
          </template>
        </p>
      </div>

      <div class="install-card__actions">
        <button v-if="canInstall" type="button" class="install-card__primary" @click="promptInstall">
          立即安装
        </button>
        <button type="button" class="install-card__ghost" @click="dismissPrompt">稍后再说</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { usePwaInstallPrompt } from '@/composables/usePwaInstallPrompt'

const { canInstall, promptInstall, dismissPrompt, shouldShow } = usePwaInstallPrompt()
</script>

<style scoped>
.install-card {
  overflow: hidden;
  position: relative;
  padding: 18px;
  background:
    radial-gradient(circle at right top, rgba(126, 201, 195, 0.24), transparent 34%),
    linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(255, 250, 246, 0.96));
}

.install-card__content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.install-card__eyebrow {
  margin: 0 0 8px;
  color: var(--color-accent);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.install-card__title {
  margin: 0;
  font-size: 18px;
  line-height: 1.4;
}

.install-card__desc {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.6;
}

.install-card__actions {
  display: flex;
  gap: 10px;
}

.install-card__primary,
.install-card__ghost {
  min-height: 44px;
  padding: 0 16px;
  border-radius: 16px;
  font-weight: 700;
}

.install-card__primary {
  background: linear-gradient(135deg, var(--color-milk), #67b9b1);
  color: #fff;
}

.install-card__ghost {
  background: rgba(255, 255, 255, 0.78);
  color: var(--text-secondary);
}
</style>
