import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import { definePreset } from '@primevue/themes'
import Aura from '@primevue/themes/aura'
import 'primeicons/primeicons.css'
import App from './App.vue'

// 翠绿主色（emerald 10 阶），覆盖 Aura 默认的 emerald 语义色
const Emerald = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      300: '#6ee7b7',
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      700: '#047857',
      800: '#065f46',
      900: '#064e3b',
      950: '#022c22',
    },
  },
})

createApp(App)
  .use(PrimeVue, {
    theme: { preset: Emerald, options: { darkModeSelector: '.never-dark', cssLayer: false } },
    ripple: false,
  })
  .mount('#app')
