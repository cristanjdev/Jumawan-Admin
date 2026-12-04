import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  RefreshCw,
  Plus,
  LayoutTemplate,
  Inbox,
  AlertCircle,
  ArrowUpRight,
  ChevronRight,
  BarChart3,
  Layers,
  Award,
} from 'lucide-react'
import { DashboardStats } from '@/components/admin/Dashboard/DashboardStats'
import { RecentMessages } from '@/components/admin/Dashboard/RecentMessages'
import { RecentProjects } from '@/components/admin/Dashboard/RecentProjects'
import { useDashboardStats } from '@/hooks/useDashboard'
import { usePublishStatusStore } from '@/stores/usePublishStatusStore'
import { PageHeader, PageSkeleton, EmptyState, StatusBadge } from '@/components/admin/shared'
import { PUBLIC_SITE_URL } from '@/lib/siteImage'
import { formatRelativeTime } from '@/lib/utils'

const QUICK_LINKS = [
  { to: '/admin/projects?new=1', label: 'New project', hint: 'Create case study', icon: Plus },
  { to: '/admin/certificates?new=1', label: 'Add certificate', hint: 'Upload credential', icon: Award },
  { to: '/admin/hero', label: 'Hero & portrait', hint: 'Media, 3D style, CV', icon: LayoutTemplate },
  { to: '/admin/skills', label: 'Skills matrix', hint: 'Categories & examples', icon: Layers },
  { to: '/admin/contact', label: 'Contact inbox', hint: 'Triage inquiries', icon: Inbox },
  { to: '/admin/analytics', label: 'Traffic analytics', hint: 'Views & events', icon: BarChart3 },
] as const

export const DashboardPage = () => {
  const { data: stats, isLoading, isFetching, refetch } = useDashboardStats()
  const hasUnpublishedChanges = usePublishStatusStore((s) => s.hasUnpublishedChanges)
  const lastPublishedAt = usePublishStatusStore((s) => s.lastPublishedAt)
  const lastEditedAt = usePublishStatusStore((s) => s.lastEditedAt)
  const siteHost = PUBLIC_SITE_URL.replace(/^https?:\/\//, '')

  if (isLoading) {
    return <PageSkeleton variant="dashboard" />
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        <PageHeader title="Overview" description={`Content summary for ${siteHost}`} />
        <EmptyState
          icon={<AlertCircle className="h-4 w-4" />}
          title="Could not load dashboard stats"
          description="Check that Convex is reachable and try refreshing."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description={`Content inventory and recent inbox activity for ${siteHost}`}
        actions={
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      {/* Asymmetric Executive Workspace: Primary Feeds + Sticky Utility Rail */}
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_320px]">
        {/* Left Main Content */}
        <div className="min-w-0 space-y-6">
          <DashboardStats stats={stats} />
          <RecentProjects projects={stats.recentProjects} />
          <RecentMessages messages={stats.recentMessages} />
        </div>

        {/* Right Sticky Rail */}
        <aside className="space-y-5 xl:sticky xl:top-20">
          {/* Publishing Status Card */}
          <section className="overflow-hidden rounded-lg border border-border bg-card shadow-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Site Snapshot
              </h2>
              <StatusBadge
                tone={hasUnpublishedChanges ? 'warning' : 'active'}
                label={hasUnpublishedChanges ? 'Pending publish' : 'Synced'}
                dot
              />
            </div>

            <div className="space-y-3 p-4">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {hasUnpublishedChanges
                  ? 'You have saved edits in Convex that are not yet live. Use Publish site in the top bar to rebuild the static snapshot.'
                  : 'All saved Convex edits are aligned with your last triggered build.'}
              </p>

              <dl className="divide-y divide-border rounded-md border border-border bg-surface-inset text-xs">
                <div className="flex items-center justify-between px-3 py-2">
                  <dt className="text-muted-foreground">Last edit</dt>
                  <dd className="font-mono text-[11px] tabular-nums text-foreground">
                    {lastEditedAt ? formatRelativeTime(lastEditedAt) : '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <dt className="text-muted-foreground">Last published</dt>
                  <dd className="font-mono text-[11px] tabular-nums text-foreground">
                    {lastPublishedAt ? formatRelativeTime(lastPublishedAt) : 'Not recorded'}
                  </dd>
                </div>
              </dl>

              <Button variant="outline" size="sm" asChild className="w-full justify-between">
                <a href={PUBLIC_SITE_URL} target="_blank" rel="noopener noreferrer">
                  <span className="truncate font-mono text-[11px]">Open {siteHost}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              </Button>
            </div>
          </section>

          {/* Quick Actions Rail */}
          <section className="overflow-hidden rounded-lg border border-border bg-card shadow-surface">
            <div className="border-b border-border px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Actions
              </h2>
            </div>
            <ul className="divide-y divide-border">
              {QUICK_LINKS.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-surface-hover"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-surface-inset text-muted-foreground transition-colors group-hover:text-primary">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-foreground">
                            {item.label}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">{item.hint}</p>
                        </div>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
