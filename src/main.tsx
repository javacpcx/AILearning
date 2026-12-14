import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ProAccessProvider } from './contexts/ProAccessContext.tsx'
import { I18nProvider } from './i18n/I18nContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <ProAccessProvider>
        <App />
      </ProAccessProvider>
    </I18nProvider>
  </StrictMode>,
)
