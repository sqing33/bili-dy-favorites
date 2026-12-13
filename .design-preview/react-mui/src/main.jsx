import React from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material'
import App from './App.jsx'
const light = createTheme({ palette:{mode:'light'}, typography:{fontFamily:'-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif'} })
createRoot(document.getElementById('root')).render(<ThemeProvider theme={light}><CssBaseline/><App/></ThemeProvider>)
