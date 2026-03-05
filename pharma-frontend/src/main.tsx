import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/clerk-react'
import App from './App'
import './index.css'

// Import your publishable key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  console.warn("Missing VITE_CLERK_PUBLISHABLE_KEY in .env.local")
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {PUBLISHABLE_KEY ? (
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClerkProvider>
    ) : (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif', backgroundColor: '#fff0f0', color: '#d00', height: '100vh' }}>
        <h2>Clerk Key Required</h2>
        <p>You need to add your Clerk Publishable Key manually.</p>
        <p>1. Open the file <code>pharma-frontend/.env.local</code> (create it if needed)</p>
        <p>2. Add: <code>VITE_CLERK_PUBLISHABLE_KEY=pk_test_...</code></p>
        <p>3. Restart the dev server.</p>
      </div>
    )}
  </React.StrictMode>
)
