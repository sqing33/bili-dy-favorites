import React from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core'
import '@mantine/core/styles.css'
import App from './App.jsx'
createRoot(document.getElementById('root')).render(
  <MantineProvider defaultColorScheme="light" theme={{fontFamily:'-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif',primaryColor:'indigo'}}><App/></MantineProvider>
)
