import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Vant from 'vant'
import { registerSW } from 'virtual:pwa-register'
import App from './App.vue'
import router from './router'
import 'vant/lib/index.css'
import './styles/main.css'

const updateSW = registerSW({
  onNeedRefresh() {
    if (window.confirm('发现新版本，是否立即刷新更新？')) {
      updateSW(true)
    }
  }
})

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(Vant)
app.mount('#app')
