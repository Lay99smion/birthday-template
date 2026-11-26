import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import { siteConfig } from './config.js'

document.title = siteConfig.page.title
document.querySelector('meta[name="description"]')?.setAttribute('content', siteConfig.page.description)

createApp(App).mount('#app')
