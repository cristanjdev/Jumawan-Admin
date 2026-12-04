import { cn } from '@/lib/utils'

type StatusTone =
  | 'unread'
  | 'read'
  | 'replied'
  | 'archived'
  | 'active'
  | 'hidden'
  | 'featured'
  | 'warning'
  | 'neutral'

interface StatusBadgeProps {
  tone: StatusTone
  label: string
  dot?: boolean
  className?: string
}

const TONE_STYLES: Record<StatusTone, { pill: string; dot: string }> = {
  unread: {
    pill: 'border-status-danger/30 bg-status-danger/10 text-status-danger',
    dot: 'bg-status-danger',
  },
  read: {
    pill: 'border-status-info/30 bg-status-info/10 text-status-info',
    dot: 'bg-status-info',
  },
  replied: {
    pill: 'border-status-success/30 bg-status-success/10 text-status-success',
    dot: 'bg-status-success',
  },
  archived: {
    pill: 'border-border bg-secondary text-muted-foreground',
    dot: 'bg-muted-foreground',
  },
  active: {
    pill: 'border-status-success/30 bg-status-success/10 text-status-success',
    dot: 'bg-status-success',
  },
  hidden: {
    pill: 'border-border bg-secondary text-muted-foreground',
    dot: 'bg-muted-foreground/70',
  },
  featured: {
    pill: 'border-status-warning/30 bg-status-warning/10 text-status-warning',
    dot: 'bg-status-warning',
  },
  warning: {
    pill: 'border-status-warning/30 bg-status-warning/10 text-status-warning',
    dot: 'bg-status-warning',
  },
  neutral: {
    pill: 'border-border bg-secondary text-secondary-foreground',
    dot: 'bg-muted-foreground',
  },
}

export function StatusBadge({ tone, label, dot = false, className }: StatusBadgeProps) {
  const style = TONE_STYLES[tone]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize',
        style.pill,
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', style.dot)} />}
      {label}
    </span>
  )
}
