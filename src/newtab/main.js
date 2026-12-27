import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { i18n, loadLocale } from './i18n/index.js'

const app = createApp(App)
app.use(i18n)
// 先读取语言偏好再挂载，避免首屏语言闪烁
loadLocale().finally(() => app.mount('#app'))
