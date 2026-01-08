import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { initKeycloak } from '@/services/keycloackService'

import App from './App.vue'
import router from './router'



initKeycloak(() => {

    const app = createApp(App)

    app.use(createPinia())
    app.use(router)
    app.mount('#app')
})

// app.mount('#app')
