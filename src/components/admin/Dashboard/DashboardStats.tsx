import { Link } from 'react-router-dom'
import { FolderOpen, Award, Inbox, MailWarning, ArrowUpRight } from 'lucide-react'
import { DashboardStats as DashboardStatsType } from '@/lib/types'
import { cn } from '@/lib/utils'

interface DashboardStatsProps {
  stats: DashboardStatsType
}

export const DashboardStats = ({ stats }: DashboardStatsProps) => {
  const hasUnread = stats.unreadMessages > 0

  const metrics = [
    {
      label: 'Projects',
      value: stats.totalProjects,
      sublabel: 'Published & draft items',
      to: '/admin/projects',
      icon: FolderOpen,
      alert: false,
    },
    {
      label: 'Certificates',
      value: stats.totalCertificates,
      sublabel: 'Participation & recognition',
      to: '/admin/certificates',
      icon: Award,
      alert: false,
    },
    {
      label: 'Messages',
      value: stats.totalMessages,
      sublabel: 'Total contact inquiries',
      to: '/admin/contact',
      icon: Inbox,
      alert: false,
    },
    {
      label: 'Unread',
      value: stats.unreadMessages,
      sublabel: hasUnread ? 'Needs a response' : 'Inbox caught up',
      to: hasUnread ? '/admin/contact?status=unread' : '/admin/contact',
      icon: MailWarning,
      alert: hasUnread,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border shadow-surface lg:grid-cols-4">
      {metrics.map((item) => {
        const Icon = item.icon
        return (
          <Link
            key={item.label}
            to={item.to}
            className="group bg-card p-5 transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
              <div className="flex items-center gap-1 text-muted-foreground/80 transition-colors group-hover:text-primary">
                <Icon className={cn('h-3.5 w-3.5', item.alert && 'text-status-danger')} />
                <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </div>
            <div
              className={cn(
                'mt-2.5 text-2xl font-semibold tracking-tight tabular-nums',
                item.alert ? 'text-status-danger' : 'text-foreground'
              )}
            >
              {item.value}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{item.sublabel}</p>
          </Link>
        )
      })}
    </div>
  )
}
