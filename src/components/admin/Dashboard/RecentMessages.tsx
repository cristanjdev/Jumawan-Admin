import { Link } from 'react-router-dom'
import { ArrowRight, Inbox } from 'lucide-react'
import { ContactMessage } from '@/lib/types'
import { formatRelativeTime } from '@/lib/utils'
import { EmptyState, StatusBadge } from '@/components/admin/shared'

interface RecentMessagesProps {
  messages: ContactMessage[]
}

export const RecentMessages = ({ messages }: RecentMessagesProps) => {
  return (
    <section className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Recent Messages</h2>
          <p className="text-xs text-muted-foreground">Latest submissions from the contact form</p>
        </div>
        <Link
          to="/admin/contact"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {messages.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<Inbox className="h-4 w-4" />}
            title="No messages yet"
            description="New inquiries submitted on your portfolio will appear here."
            className="border-0 bg-transparent py-8"
          />
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {messages.map((message) => (
            <li key={message.id}>
              <Link
                to={`/admin/contact?id=${encodeURIComponent(message.id)}`}
                className="block px-5 py-3.5 transition-colors hover:bg-surface-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {message.name}
                      </span>
                      <StatusBadge tone={message.status} label={message.status} dot />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {message.subject ? `${message.subject} — ` : ''}
                      {message.email}
                    </p>
                  </div>
                  <span className="shrink-0 tabular-nums text-[11px] text-muted-foreground">
                    {formatRelativeTime(message.created_at)}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {message.message}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
