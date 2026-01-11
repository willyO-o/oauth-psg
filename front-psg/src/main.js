import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { initKeycloak } from '@/services/keycloakService'

import App from './App.vue'
import router from './router'



initKeycloak(() => {

    const app = createApp(App)

    app.use(createPinia())
    app.use(router)
    app.mount('#app')
})

// app.mount('#app')
