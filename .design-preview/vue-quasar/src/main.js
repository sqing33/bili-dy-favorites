import { createApp } from 'vue'
import { Quasar } from 'quasar'
import './assets/material-icons/material-icons.css'
import 'quasar/src/css/index.sass'
import App from './App.vue'

createApp(App).use(Quasar, {
  config: {
    brand: {
      primary: '#f0571e',
      secondary: '#ff8a3d',
      accent: '#ffb020',
      positive: '#2e9e5b',
      negative: '#d92d20',
      warning: '#f79009',
      info: '#0e9384',
    },
  },
  plugins: {},
}).mount('#q-app')
