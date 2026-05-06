import { computed, onMounted, ref } from 'vue'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const dismissed = ref(localStorage.getItem('baby-daily-pwa-install-dismissed') === '1')
const canInstall = ref(false)
const installed = ref(false)
let initialized = false

export function usePwaInstallPrompt() {
  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent)
  const isStandalone = computed(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)').matches
    const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    return displayMode || iosStandalone || installed.value
  })

  onMounted(() => {
    if (initialized) {
      return
    }

    initialized = true

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault()
      deferredPrompt.value = event as BeforeInstallPromptEvent
      canInstall.value = true
    })

    window.addEventListener('appinstalled', () => {
      installed.value = true
      canInstall.value = false
      deferredPrompt.value = null
    })
  })

  const shouldShow = computed(() => {
    return !dismissed.value && !isStandalone.value && (canInstall.value || isIos)
  })

  async function promptInstall() {
    if (!deferredPrompt.value) {
      return
    }

    await deferredPrompt.value.prompt()
    const choice = await deferredPrompt.value.userChoice
    if (choice.outcome === 'accepted') {
      canInstall.value = false
    }
  }

  function dismissPrompt() {
    dismissed.value = true
    localStorage.setItem('baby-daily-pwa-install-dismissed', '1')
  }

  return {
    canInstall,
    isIos,
    isStandalone,
    shouldShow,
    promptInstall,
    dismissPrompt
  }
}
