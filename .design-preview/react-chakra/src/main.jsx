import React from 'react'
import { createRoot } from 'react-dom/client'
import { ChakraProvider, extendTheme } from '@chakra-ui/react'
import App from './App.jsx'
const theme = extendTheme({
  config: { initialColorMode: 'light', useSystemColorMode: false },
  colors: { brand: { 500: '#0d9488', 600: '#0f766e' } },
  fonts: { body: '-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif' },
})
createRoot(document.getElementById('root')).render(<ChakraProvider theme={theme}><App/></ChakraProvider>)
