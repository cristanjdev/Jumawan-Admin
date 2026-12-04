import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Eye, TrendingUp, Calendar, Activity, AlertCircle, Globe } from 'lucide-react'
import { useAnalytics } from '@/hooks/useAnalytics'
import { PageHeader, PageSkeleton, EmptyState, StatusBadge } from '@/components/admin/shared'
import { cn, formatRelativeTime } from '@/lib/utils'

function stripOrigin(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.pathname + (parsed.search || '')
  } catch {
    return url
  }
}

function extractHost(url: string | undefined): string {
  if (!url) return 'Direct / None'
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export const AnalyticsPage = () => {
  const [timeRange, setTimeRange] = useState<'7' | '30' | '90'>('7')
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [eventFilter, setEventFilter] = useState<string>('all')

  const days = parseInt(timeRange, 10)
  const { data: analytics, isLoading } = useAnalytics(days)

  const peakDay = useMemo(() => {
    if (!analytics || analytics.dailyStats.length === 0) return null
    return analytics.dailyStats.reduce(
      (best, day) => (day.views > best.views ? day : best),
      analytics.dailyStats[0]
    )
  }, [analytics])

  const eventTypes = useMemo(() => {
    if (!analytics) return []
    return [...new Set(analytics.recentActivity.map((a) => a.event_type))].sort()
  }, [analytics])

  const filteredEvents = useMemo(() => {
    if (!analytics) return []
    if (eventFilter === 'all') return analytics.recentActivity
    return analytics.recentActivity.filter((a) => a.event_type === eventFilter)
  }, [analytics, eventFilter])

  const referrers = useMemo(() => {
    if (!analytics) return []
    const counts = new Map<string, number>()
    for (const ev of analytics.recentActivity) {
      const host = extractHost(ev.referrer)
      counts.set(host, (counts.get(host) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([host, count]) => ({ host, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [analytics])

  if (isLoading) {
    return <PageSkeleton variant="dashboard" />
  }

  if (!analytics) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Analytics"
          description="Anonymous traffic and interaction events from your portfolio"
        />
        <EmptyState
          icon={<AlertCircle className="h-4 w-4" />}
          title="Could not load analytics"
          description="Verify your Convex connection and try refreshing the page."
        />
      </div>
    )
  }

  const avgPerDay = analytics.totalViews / days
  const maxViews = Math.max(1, ...analytics.dailyStats.map((d) => d.views))
  const avgPct = analytics.totalViews === 0 ? 0 : Math.min(100, (avgPerDay / maxViews) * 100)
  const activeDay =
    hoveredIndex !== null && analytics.dailyStats[hoveredIndex]
      ? analytics.dailyStats[hoveredIndex]
      : null
  const totalPageViewsSum = Math.max(
    1,
    analytics.pageViews.reduce((acc, p) => acc + p.views, 0)
  )
  const totalReferrerEvents = Math.max(
    1,
    referrers.reduce((acc, r) => acc + r.count, 0)
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Anonymous page views and interaction events (IP addresses are not stored)"
        actions={
          <Tabs
            value={timeRange}
            onValueChange={(v) => {
              setTimeRange(v as '7' | '30' | '90')
              setHoveredIndex(null)
            }}
          >
            <TabsList>
              <TabsTrigger value="7">7d</TabsTrigger>
              <TabsTrigger value="30">30d</TabsTrigger>
              <TabsTrigger value="90">90d</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      {/* Unified Traffic Console Card: KPI Header Strip + Interactive Daily Bar Chart */}
      <section className="overflow-hidden rounded-lg border border-border bg-card shadow-surface">
        <div className="grid grid-cols-1 gap-px border-b border-border bg-border sm:grid-cols-3">
          <div className="bg-card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Page Views</span>
              <Eye className="h-3.5 w-3.5 text-muted-foreground/75" />
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {analytics.totalViews.toLocaleString()}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Last {days} days</p>
          </div>

          <div className="bg-card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Daily Average</span>
              <TrendingUp className="h-3.5 w-3.5 text-muted-foreground/75" />
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {avgPerDay >= 10 ? Math.round(avgPerDay).toLocaleString() : avgPerDay.toFixed(1)}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Views per day</p>
          </div>

          <div className="bg-card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Peak Day</span>
              <Calendar className="h-3.5 w-3.5 text-muted-foreground/75" />
            </div>
            <div className="mt-2 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {peakDay ? peakDay.views.toLocaleString() : 0}
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {peakDay && peakDay.views > 0
                ? formatShortDate(peakDay.date)
                : 'No traffic recorded'}
            </p>
          </div>
        </div>

        {/* Chart Body */}
        <div className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Daily Views</h2>
              <p className="text-xs text-muted-foreground">
                Hover bars to inspect daily counts; dashed rule marks period average.
              </p>
            </div>
            <div className="text-xs tabular-nums text-muted-foreground">
              {activeDay ? (
                <span className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-inset px-2.5 py-1 text-foreground">
                  <span className="font-medium">{formatShortDate(activeDay.date)}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className="font-mono text-primary">
                    {activeDay.views} {activeDay.views === 1 ? 'view' : 'views'}
                  </span>
                </span>
              ) : (
                <span>
                  Peak: {analytics.totalViews === 0 ? 0 : maxViews} / day
                </span>
              )}
            </div>
          </div>

          {analytics.dailyStats.length === 0 ? (
            <p className="py-10 text-center text-xs text-muted-foreground">No daily data available.</p>
          ) : (
            <div className="space-y-2">
              <div className="relative h-52 w-full">
                {/* Horizontal gridlines */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                  {[maxViews, Math.round(maxViews / 2), 0].map((tick, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-7 text-right font-mono text-[10px] tabular-nums text-muted-foreground/70">
                        {analytics.totalViews === 0 ? 0 : tick}
                      </span>
                      <div className="h-px flex-1 border-t border-dashed border-border/70" />
                    </div>
                  ))}
                </div>

                {/* Period average dashed baseline */}
                {analytics.totalViews > 0 && avgPct > 0 && (
                  <div
                    aria-hidden="true"
                    style={{ bottom: `${avgPct}%` }}
                    className="pointer-events-none absolute left-9 right-0 border-t border-dashed border-primary/40"
                  />
                )}

                {/* Bars */}
                <div
                  className="absolute inset-y-1 left-9 right-0 flex items-end gap-[2px]"
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {analytics.dailyStats.map((day, idx) => {
                    const heightPct =
                      analytics.totalViews === 0
                        ? 0
                        : Math.max(day.views > 0 ? 4 : 0, (day.views / maxViews) * 100)
                    const isHovered = hoveredIndex === idx

                    return (
                      <div
                        key={day.date}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        className="group flex h-full flex-1 flex-col justify-end"
                      >
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={cn(
                            'w-full rounded-t-[2px] transition-colors',
                            day.views === 0
                              ? 'h-[2px] bg-border/50'
                              : isHovered
                                ? 'bg-primary'
                                : 'bg-primary/65 group-hover:bg-primary'
                          )}
                        />
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pl-9 font-mono text-[10px] text-muted-foreground">
                <span>{formatShortDate(analytics.dailyStats[0].date)}</span>
                <span>
                  {formatShortDate(
                    analytics.dailyStats[Math.floor(analytics.dailyStats.length / 2)].date
                  )}
                </span>
                <span>
                  {formatShortDate(analytics.dailyStats[analytics.dailyStats.length - 1].date)}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Asymmetric Breakdown */}
      <div className="grid items-start gap-6 lg:grid-cols-[5fr_7fr]">
        {/* Left: Top Pages + Referrers */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Pages</CardTitle>
              <CardDescription>Most visited paths over the last {days} days</CardDescription>
            </CardHeader>
            <CardContent>
              {analytics.pageViews.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No page views recorded in this window.
                </p>
              ) : (
                <ul className="space-y-3">
                  {analytics.pageViews.slice(0, 8).map((item, idx) => {
                    const pct = Math.round((item.views / totalPageViewsSum) * 100)
                    const displayPath = stripOrigin(item.page)
                    return (
                      <li key={`${item.page}-${idx}`} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="truncate font-mono text-foreground" title={item.page}>
                            {displayPath}
                          </span>
                          <span className="shrink-0 tabular-nums text-muted-foreground">
                            <strong className="font-medium text-foreground">{item.views}</strong>{' '}
                            <span className="text-[11px]">({pct}%)</span>
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-inset">
                          <div
                            className="h-full rounded-full bg-primary/70"
                            style={{ width: `${Math.max(2, pct)}%` }}
                          />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Referrers</CardTitle>
              <CardDescription>Traffic sources from the latest 20 logged events</CardDescription>
            </CardHeader>
            <CardContent>
              {referrers.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  No referrer data recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-md border border-border bg-surface-inset">
                  {referrers.map((ref) => {
                    const pct = Math.round((ref.count / totalReferrerEvents) * 100)
                    return (
                      <li
                        key={ref.host}
                        className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                      >
                        <span className="flex min-w-0 items-center gap-2 text-foreground">
                          <Globe className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          <span className="truncate font-mono text-[11px]">{ref.host}</span>
                        </span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">
                          {ref.count} <span className="text-[10px]">({pct}%)</span>
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Recent Activity Stream Table */}
        <Card className="overflow-hidden">
          <CardHeader className="space-y-3">
            <div>
              <CardTitle>Activity Stream</CardTitle>
              <CardDescription>Latest 20 recorded events across the portfolio</CardDescription>
            </div>
            {eventTypes.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setEventFilter('all')}
                  className={cn(
                    'rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors',
                    eventFilter === 'all'
                      ? 'border-primary/35 bg-primary/15 text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  )}
                >
                  All
                </button>
                {eventTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setEventFilter(type)}
                    className={cn(
                      'rounded-md border px-2 py-0.5 font-mono text-[11px] transition-colors',
                      eventFilter === type
                        ? 'border-primary/35 bg-primary/15 text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {filteredEvents.length === 0 ? (
              <div className="px-5 pb-10 pt-4 text-center">
                <Activity className="mx-auto mb-2 h-4 w-4 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">No recent activity logged.</p>
              </div>
            ) : (
              <div className="max-h-[460px] overflow-y-auto border-t border-border">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 border-b border-border bg-card text-[11px] text-muted-foreground">
                    <tr>
                      <th className="px-5 py-2 font-medium">Event</th>
                      <th className="px-3 py-2 font-medium">Path</th>
                      <th className="px-5 py-2 text-right font-medium">When</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredEvents.map((activity, idx) => (
                      <tr key={activity.id || idx} className="hover:bg-surface-hover">
                        <td className="whitespace-nowrap px-5 py-2.5">
                          <StatusBadge
                            tone={activity.event_type === 'page_view' ? 'neutral' : 'active'}
                            label={activity.event_type}
                            className="font-mono normal-case"
                          />
                        </td>
                        <td className="max-w-[220px] truncate px-3 py-2.5 font-mono text-[11px] text-muted-foreground">
                          {activity.page_url ? stripOrigin(activity.page_url) : '—'}
                        </td>
                        <td className="whitespace-nowrap px-5 py-2.5 text-right tabular-nums text-[11px] text-muted-foreground">
                          {formatRelativeTime(activity.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
