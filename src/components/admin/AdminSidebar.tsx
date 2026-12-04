import { Link, useLocation } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowUpRight, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PUBLIC_SITE_URL } from '@/lib/siteImage'
import { DashboardStats } from '@/lib/types'
import { queryKeys as dashboardKeys } from '@/hooks/useDashboard'
import { prefetchRoute } from '@/lib/routePrefetch'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { ADMIN_NAV_GROUPS } from './navigation'

interface AdminSidebarProps {
  className?: string
  onItemClick?: () => void
  onOpenQuickJump?: () => void
}

export const AdminSidebar = ({ className, onItemClick, onOpenQuickJump }: AdminSidebarProps) => {
  const location = useLocation()
  const queryClient = useQueryClient()

  // Read cached unread count without firing any extra Convex queries
  const cachedStats = queryClient.getQueryData<DashboardStats>(dashboardKeys.dashboardStats)
  const unreadCount = cachedStats?.unreadMessages ?? 0

  const isActive = (path: string) => location.pathname === path
  const siteHost = PUBLIC_SITE_URL.replace(/^https?:\/\//, '')

  return (
    <aside className={cn('flex h-full flex-col border-r border-border bg-sidebar', className)}>
      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <Link
          to="/admin/dashboard"
          onClick={onItemClick}
          className="flex items-center gap-2.5 text-foreground focus-visible:outline-none"
        >
          <BrandLogo className="h-7 shrink-0" />
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight">Portfolio Studio</span>
          </div>
        </Link>
      </div>

      {/* Quick Jump trigger */}
      {onOpenQuickJump && (
        <div className="px-3 pt-3">
          <button
            type="button"
            onClick={() => {
              onItemClick?.()
              onOpenQuickJump()
            }}
            className="flex w-full items-center justify-between rounded-md border border-border bg-surface-inset px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-border/80 hover:text-foreground"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span>Quick jump…</span>
            </span>
            <kbd className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px]">
              Ctrl K
            </kbd>
          </button>
        </div>
      )}

      {/* Grouped Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <nav aria-label="Admin sections" className="space-y-5">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.path)
                  const showUnread = item.path === '/admin/contact' && unreadCount > 0

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onItemClick}
                      onMouseEnter={() => prefetchRoute(item.path)}
                      onFocus={() => prefetchRoute(item.path)}
                      className={cn(
                        'relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                        active
                          ? 'bg-primary/12 text-foreground'
                          : 'text-muted-foreground hover:bg-surface-hover hover:text-foreground'
                      )}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-primary"
                        />
                      )}
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors',
                          active ? 'text-primary' : 'text-muted-foreground'
                        )}
                      />
                      <span className="flex-1 truncate">{item.label}</span>
                      {showUnread && (
                        <span className="tabular-nums rounded-md border border-status-danger/30 bg-status-danger/15 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-status-danger">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Footer link to live site */}
      <div className="shrink-0 border-t border-border p-3">
        <a
          href={PUBLIC_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-md border border-border bg-surface-inset px-3 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <span className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-status-success" />
            <span className="truncate font-mono text-[11px]">{siteHost}</span>
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>
    </aside>
  )
}
