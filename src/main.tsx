import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/App'
import { applyMotionClass } from '@/lib/motion'
import '@/styles/index.css'

const container = document.getElementById('root')
if (!container) throw new Error('index.html has no #root element')

applyMotionClass()
createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
