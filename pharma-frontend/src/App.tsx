import { Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react'
import ErrorBoundary from './components/ErrorBoundary'

// Page Imports
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import DomainView from './pages/DomainView'
import ListDetail from './pages/ListDetail'
import HistoryPage from './pages/HistoryPage'
import DomainHistoryPage from './pages/DomainHistoryPage'
import DomainVersionHistoryPage from './pages/DomainVersionHistoryPage'
import RequestContextPage from './pages/RequestContextPage'
import ArchitectureDiagram from './pages/ArchitectureDiagram'
import SidebarListBot from './components/SidebarListBot'

// Helper component for protected layouts
function ProtectedLayout() {
  return (
    <div className="h-screen flex overflow-hidden bg-[#0B1121] text-slate-300 font-sans">
      <aside className="flex-shrink-0 border-r border-slate-800/60 shadow-2xl h-full bg-[#111827] z-20">
        <SidebarListBot />
      </aside>

      <main className="flex-1 min-w-0 overflow-auto relative">
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px]"></div>
        </div>

        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/domain/:domainKey" element={<DomainView />} />
            <Route path="/domain/:domainKey/history" element={<DomainHistoryPage />} />
            <Route path="/domain/:domainKey/versions" element={<DomainVersionHistoryPage />} />
            <Route path="/domain/:domainKey/requests" element={<RequestContextPage />} />
            <Route path="/list/:id" element={<ListDetail />} />
            <Route path="/list/:id/history" element={<HistoryPage />} />
            <Route path="/architecture" element={<ArchitectureDiagram />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <>
        <SignedOut>
          <Routes>
            {/* Unauthenticated people see the Landing Page at the root */}
            <Route path="/" element={<LandingPage />} />
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </SignedOut>

        <SignedIn>
          <ProtectedLayout />
        </SignedIn>
      </>
    </ErrorBoundary>
  )
}