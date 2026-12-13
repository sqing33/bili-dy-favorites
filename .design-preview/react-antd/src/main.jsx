import React from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider, theme as antTheme } from 'antd'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <ConfigProvider theme={{ algorithm: antTheme.defaultAlgorithm, token: { borderRadius: 8 } }}>
    <App />
  </ConfigProvider>
)
