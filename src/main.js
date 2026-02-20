import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

import './assets/styles.css'

import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faBed, faCouch, faChair, faLightbulb, faTable, faBook, faTrash } from '@fortawesome/free-solid-svg-icons'

library.add(faBed, faCouch, faChair, faLightbulb, faTable, faBook, faTrash)

const app = createApp(App)

app.component('font-awesome-icon', FontAwesomeIcon)

app.use(createPinia())
app.use(router)

app.mount('#app')
