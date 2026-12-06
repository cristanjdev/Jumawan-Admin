import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from '@/components/ui/toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { LoginForm } from '@/components/auth/LoginForm'
import { useAuthStore } from '@/stores/useAuthStore'
import { LazyPages } from '@/lib/routePrefetch'

const queryClient = new QueryClient()

const App = () => {
  const checkSession = useAuthStore((state) => state.checkSession)

  useEffect(() => {
    checkSession()
  }, [checkSession])

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={250}>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/admin" replace />} />
            <Route path="/admin" element={<LoginForm />} />

            {/* Persistent Admin Shell Route — sidebar & topbar stay mounted seamlessly across all pages */}
            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin/dashboard" element={<LazyPages.Dashboard />} />
              <Route path="/admin/hero" element={<LazyPages.Hero />} />
              <Route path="/admin/about" element={<LazyPages.About />} />
              <Route path="/admin/skills" element={<LazyPages.Skills />} />
              <Route path="/admin/projects" element={<LazyPages.Projects />} />
              <Route path="/admin/certificates" element={<LazyPages.Certificates />} />
              <Route path="/admin/work-experience" element={<LazyPages.WorkExperience />} />
              <Route path="/admin/education" element={<LazyPages.Education />} />
              <Route path="/admin/tools" element={<LazyPages.Tools />} />
              <Route path="/admin/contact" element={<LazyPages.Contact />} />
              <Route path="/admin/analytics" element={<LazyPages.Analytics />} />
              <Route path="/admin/chatbot" element={<LazyPages.Chatbot />} />
            </Route>

            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  )
}

export default App
