import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { applyThemeMode, getStoredTheme } from './utils/theme'
import { startFirestoreSync } from './services/firestoreSync'

applyThemeMode(getStoredTheme())
startFirestoreSync()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
