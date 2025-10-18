import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext'
import { authService } from './services/authService'
import { recordsService } from './services/recordsService'

declare global {
  interface Window {
    __authTestApi?: {
      reset: () => void
      getLatestOtp: (email: string) => string | null
    }
  }
}

if (import.meta.env.DEV) {
  window.__authTestApi = {
    reset: () => {
      authService.resetAll()
      recordsService.resetAll()
    },
    getLatestOtp: (email: string) => authService.peekOtp(email),
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
