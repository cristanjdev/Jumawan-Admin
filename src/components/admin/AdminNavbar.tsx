import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  LogOut,
  User,
  Menu,
  Rocket,
  Loader2,
} from 'lucide-react'
import { ConvexError } from 'convex/values'
import { api } from 'convex/_generated/api'
import { convexClient } from '@/lib/convexClient'
import { useToast } from '@/hooks/use-toast'
import { AdminSidebar } from './AdminSidebar'

export const AdminNavbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin')
  }

  // The public site shows a snapshot of the content taken when it's built (so visitors don't use the
  // Convex free plan); publishing rebuilds it with the latest changes
  const [publishing, setPublishing] = useState(false)
  const { toast } = useToast()
  const handlePublish = async () => {
    setPublishing(true)
    try {
      await convexClient.action(api.publish.publishSite)
      toast({ title: 'Publishing', description: 'The site is rebuilding with your changes. They go live in about a minute.' })
    } catch (error) {
      const description = error instanceof ConvexError ? String(error.data) : 'Could not start the update. Please try again.'
      toast({ title: 'Publish failed', description, variant: 'destructive' })
    } finally {
      setPublishing(false)
    }
  }

  return (
    <nav className="bg-navy-800 border-b border-navy-700 sticky top-0 z-40">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Mobile Menu & Logo - Hidden on Desktop */}
          <div className="flex items-center gap-4 md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="text-white hover:bg-navy-700 -ml-2">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 border-r-navy-700 w-[280px] bg-navy-800">
                <AdminSidebar onItemClick={() => setIsOpen(false)} />
              </SheetContent>
            </Sheet>

            <Link to="/admin/dashboard" className="flex items-center">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">CJJ</span>
              </div>
            </Link>
          </div>

          {/* Spacer for desktop alignment if needed, or just let justify-between work */}
          <div className="hidden md:flex"></div>

          {/* Publish and user menu - Visible on all screens */}
          <div className="flex items-center gap-2 ml-auto">
            <Button
              onClick={handlePublish}
              disabled={publishing}
              size="sm"
              title="Put your changes on the public site"
              className="bg-primary text-white hover:bg-primary/90"
            >
              {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
              <span className="ml-2">Publish to site</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2 text-white hover:bg-navy-700">
                  <User className="w-4 h-4" />
                  <span className="hidden sm:block">{user?.email}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={handleSignOut} className="text-red-600">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  )
}
