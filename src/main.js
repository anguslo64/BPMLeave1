import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhTw from 'element-plus/es/locale/lang/zh-tw'

import App from './App.vue'
import './style.css'

const app = createApp(App)

app.use(createPinia())
app.use(ElementPlus, { locale: zhTw })
app.mount('#app')
