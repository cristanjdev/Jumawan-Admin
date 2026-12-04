import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { LogOut, Menu, Globe, Loader2, ChevronRight, User, ArrowUpRight, Search, Sun, Moon } from 'lucide-react'
import { ConvexError } from 'convex/values'
import { api } from 'convex/_generated/api'
import { convexClient } from '@/lib/convexClient'
import { useToast } from '@/hooks/use-toast'
import { usePublishStatusStore } from '@/stores/usePublishStatusStore'
import { useThemeStore } from '@/stores/useThemeStore'
import { PUBLIC_SITE_URL } from '@/lib/siteImage'
import { formatRelativeTime } from '@/lib/utils'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { AdminSidebar } from './AdminSidebar'
import { findNavContext } from './navigation'

interface AdminNavbarProps {
  onOpenQuickJump?: () => void
  publishDialogOpen?: boolean
  onPublishDialogOpenChange?: (open: boolean) => void
}

export const AdminNavbar = ({
  onOpenQuickJump,
  publishDialogOpen: controlledPublishOpen,
  onPublishDialogOpenChange,
}: AdminNavbarProps) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [internalPublishOpen, setInternalPublishOpen] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()

  const publishDialogOpen = controlledPublishOpen ?? internalPublishOpen
  const setPublishDialogOpen = onPublishDialogOpenChange ?? setInternalPublishOpen

  const hasUnpublishedChanges = usePublishStatusStore((s) => s.hasUnpublishedChanges)
  const lastPublishedAt = usePublishStatusStore((s) => s.lastPublishedAt)
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const navContext = findNavContext(location.pathname)
  const siteHost = PUBLIC_SITE_URL.replace(/^https?:\/\//, '')

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin')
  }

  const handlePublish = async () => {
    setPublishing(true)
    try {
      await convexClient.action(api.publish.publishSite)
      setPublishDialogOpen(false)
      toast({
        title: 'Publish started',
        description: `${siteHost} is rebuilding with your latest changes. It typically goes live in about a minute.`,
      })
    } catch (error) {
      const description =
        error instanceof ConvexError
          ? String(error.data)
          : 'Could not trigger the site rebuild. Please try again.'
      toast({ title: 'Publish failed', description, variant: 'destructive' })
    } finally {
      setPublishing(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile drawer + Breadcrumb */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex items-center gap-2 md:hidden">
              <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Open navigation" className="-ml-1.5">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[260px] p-0">
                  <AdminSidebar
                    onItemClick={() => setMobileNavOpen(false)}
                    onOpenQuickJump={onOpenQuickJump}
                  />
                </SheetContent>
              </Sheet>
              <Link
                to="/admin/dashboard"
                aria-label="Portfolio Studio dashboard"
                className="flex items-center focus-visible:outline-none"
              >
                <BrandLogo className="h-7 shrink-0" />
              </Link>
            </div>

            {navContext && (
              <div className="hidden min-w-0 items-center gap-1.5 text-xs md:flex">
                <span className="text-muted-foreground">{navContext.group}</span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                <span className="truncate font-medium text-foreground">{navContext.label}</span>
              </div>
            )}
          </div>

          {/* Right: Mobile search + Publish status + Publish trigger + Theme + Account */}
          <div className="flex items-center gap-2">
            {onOpenQuickJump && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onOpenQuickJump}
                aria-label="Quick jump"
                className="md:hidden"
              >
                <Search className="h-4 w-4" />
              </Button>
            )}

            {hasUnpublishedChanges ? (
              <span className="hidden items-center gap-1.5 rounded-md border border-status-warning/30 bg-status-warning/10 px-2.5 py-1 text-[11px] font-medium text-status-warning sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-status-warning" />
                Unpublished edits
              </span>
            ) : lastPublishedAt ? (
              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                Published {formatRelativeTime(lastPublishedAt)}
              </span>
            ) : null}

            <Button
              onClick={() => setPublishDialogOpen(true)}
              disabled={publishing}
              size="sm"
              variant={hasUnpublishedChanges ? 'default' : 'outline'}
              title={`Rebuild ${siteHost} with your saved changes`}
            >
              {publishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Globe className="h-3.5 w-3.5" />
              )}
              <span>Publish site</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Aqua Light theme' : 'Switch to Aqua Dark theme'}
              title={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
              className="text-muted-foreground hover:text-primary"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                  <User className="h-3.5 w-3.5" />
                  <span className="hidden max-w-[160px] truncate text-xs sm:inline">
                    {user?.email}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-[11px] text-muted-foreground">Signed in as</p>
                  <p className="truncate text-xs font-medium text-foreground">{user?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href={PUBLIC_SITE_URL} target="_blank" rel="noopener noreferrer">
                    <ArrowUpRight className="mr-2 h-3.5 w-3.5" />
                    Open {siteHost}
                  </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-status-danger focus:bg-status-danger/10 focus:text-status-danger"
                >
                  <LogOut className="mr-2 h-3.5 w-3.5" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <AlertDialog open={publishDialogOpen} onOpenChange={(next) => !publishing && setPublishDialogOpen(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Publish changes to {siteHost}?</AlertDialogTitle>
            <AlertDialogDescription>
              Your edits are already saved in Convex. Publishing triggers a Vercel rebuild that takes
              a fresh snapshot for the public site—usually live in about a minute.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={publishing}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                void handlePublish()
              }}
              disabled={publishing}
            >
              {publishing ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Starting build…
                </>
              ) : (
                'Publish now'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
