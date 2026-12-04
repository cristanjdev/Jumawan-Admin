import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AdminNavbar } from '@/components/admin/AdminNavbar'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminLoadingSpinner } from '@/components/admin/AdminLoadingSpinner'
import { QuickJumpDialog } from '@/components/admin/QuickJumpDialog'

export const AdminLayout = () => {
  const location = useLocation()
  const [quickJumpOpen, setQuickJumpOpen] = useState(false)
  const [publishDialogOpen, setPublishDialogOpen] = useState(false)

  // Scroll workspace cleanly to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-background bg-aqua-canvas flex">
      {/* Persistent Desktop Sidebar */}
      <div className="hidden md:flex w-60 flex-col fixed inset-y-0 z-50">
        <AdminSidebar onOpenQuickJump={() => setQuickJumpOpen(true)} />
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-60">
        <AdminNavbar
          onOpenQuickJump={() => setQuickJumpOpen(true)}
          publishDialogOpen={publishDialogOpen}
          onPublishDialogOpenChange={setPublishDialogOpen}
        />
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Suspense fallback={<AdminLoadingSpinner />}>
            <div key={location.pathname} className="animate-page-enter">
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>

      <QuickJumpDialog
        open={quickJumpOpen}
        onOpenChange={setQuickJumpOpen}
        onRequestPublish={() => setPublishDialogOpen(true)}
      />
    </div>
  )
}
