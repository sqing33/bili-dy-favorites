import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import App from './App.vue'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          background: '#ffffff',
          surface: '#ffffff',
          primary: '#673ab7',
          'primary-darken-1': '#512da8',
          secondary: '#7e57c2',
          accent: '#ab47bc',
          error: '#d32f2f',
          info: '#0288d1',
          success: '#2e7d32',
          warning: '#ed6c02',
          'on-primary': '#ffffff',
        },
      },
    },
  },
  defaults: {
    VBtn: { rounded: 'lg', elevation: 0 },
    VCard: { rounded: 'lg', elevation: 0, border: true },
    VTextField: { variant: 'outlined', density: 'compact', hideDetails: true },
  },
})

createApp(App).use(vuetify).mount('#app')
