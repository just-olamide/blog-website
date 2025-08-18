import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'bootstrap-icons/font/bootstrap-icons.css'

import './assets/main.css'

import App from './App.vue'
import router from './router'


import { useAuthStore } from '@/stores/auth'
import axios from '@/plugins/axios'

const app = createApp(App)
app.use(createPinia())
app.use(router)

// Restore user session if token exists
const authStore = useAuthStore()
const token = localStorage.getItem('token')
if (token) {
	axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
	authStore.fetchUser().catch(() => {
		// If token is invalid, clear it and redirect to login
		authStore.logout()
		router.push('/login')
	})
}

app.mount('#app')
