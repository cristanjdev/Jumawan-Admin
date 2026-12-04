import { ContactMessage } from '@/lib/types'
import { Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, StatusBadge } from '@/components/admin/shared'
import { cn, formatRelativeTime } from '@/lib/utils'

interface MessageListProps {
  messages: ContactMessage[]
  selectedId: string | null
  hasActiveFilters: boolean
  onSelect: (message: ContactMessage) => void
  onClearFilters: () => void
}

export const MessageList = ({
  messages,
  selectedId,
  hasActiveFilters,
  onSelect,
  onClearFilters,
}: MessageListProps) => {
  if (messages.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        icon={<Inbox className="h-4 w-4" />}
        title="No matching messages"
        description="No messages matched the active status filter or search query."
        action={
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Reset filters
          </Button>
        }
        className="border-0 bg-transparent py-16"
      />
    ) : (
      <EmptyState
        icon={<Inbox className="h-4 w-4" />}
        title="Inbox is empty"
        description="Contact submissions from your portfolio will appear here."
        className="border-0 bg-transparent py-16"
      />
    )
  }

  return (
    <div className="divide-y divide-border">
      {messages.map((message) => {
        const selected = message.id === selectedId
        const isUnread = message.status === 'unread'

        return (
          <button
            key={message.id}
            type="button"
            onClick={() => onSelect(message)}
            className={cn(
              'relative block w-full px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
              selected ? 'bg-primary/12' : 'hover:bg-surface-hover'
            )}
          >
            {selected && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-[2.5px] bg-primary"
              />
            )}

            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                {isUnread && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-status-danger"
                    aria-label="Unread"
                  />
                )}
                <span
                  className={cn(
                    'truncate text-sm',
                    isUnread ? 'font-semibold text-foreground' : 'font-medium text-foreground/90'
                  )}
                >
                  {message.name}
                </span>
              </div>
              <span className="shrink-0 tabular-nums text-[11px] text-muted-foreground">
                {formatRelativeTime(message.created_at)}
              </span>
            </div>

            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="truncate text-xs text-muted-foreground">
                {message.subject || message.email}
              </p>
              <StatusBadge tone={message.status} label={message.status} />
            </div>

            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground/85">
              {message.message}
            </p>
          </button>
        )
      })}
    </div>
  )
}
