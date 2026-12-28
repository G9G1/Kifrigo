import './partage'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { Secours } from './ui/Secours'
import './index.css'
createRoot(document.getElementById('root')!).render(<StrictMode><Secours><App /></Secours></StrictMode>)
