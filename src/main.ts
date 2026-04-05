import { createApp } from 'vue'
import { registerSW } from 'virtual:pwa-register'

import App from '@/app/App.vue'
import '@/app/styles/global.css'
import router from './router'

registerSW({ immediate: true })

const app = createApp(App)

app.use(router)

app.mount('#app')
