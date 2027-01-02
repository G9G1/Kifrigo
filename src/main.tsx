import './partage'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { Secours } from './ui/Secours'
import { suivreVersions } from './lib/version'
import { minuteurEnCours } from './lib/minuteurs'
import { demarrerSynchro } from './lib/synchro'
import './index.css'
suivreVersions(minuteurEnCours)
void demarrerSynchro()
createRoot(document.getElementById('root')!).render(<StrictMode><Secours><App /></Secours></StrictMode>)
