import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Trash2,
  Mail,
  MailOpen,
  Reply,
  Archive,
  Copy,
  Check,
  ArrowLeft,
  Inbox,
} from 'lucide-react'
import { ContactMessage, MessageStatus } from '@/lib/types'
import { ConfirmDeleteDialog, EmptyState, StatusBadge } from '@/components/admin/shared'
import { formatDateTime } from '@/lib/utils'

interface MessageCardProps {
  message: ContactMessage | null
  updating?: boolean
  onStatusUpdate: (id: string, status: MessageStatus) => void
  onDelete: (id: string) => Promise<void> | void
  onBackMobile?: () => void
}

export const MessageCard = ({
  message,
  updating = false,
  onStatusUpdate,
  onDelete,
  onBackMobile,
}: MessageCardProps) => {
  const [copied, setCopied] = useState(false)

  if (!message) {
    return (
      <EmptyState
        icon={<Inbox className="h-4 w-4" />}
        title="Select a message"
        description="Choose a conversation on the left — or use ↑ / ↓ arrows — to read and triage."
        className="h-full min-h-[380px] border-0 bg-transparent"
      />
    )
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(message.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable
    }
  }

  const mailtoHref = `mailto:${message.email}${
    message.subject ? `?subject=${encodeURIComponent(`Re: ${message.subject}`)}` : ''
  }`

  return (
    <div className="flex h-full min-h-[420px] flex-col">
      {/* Reading header */}
      <div className="border-b border-border px-6 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            {onBackMobile && (
              <button
                type="button"
                onClick={onBackMobile}
                className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground lg:hidden"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to list
              </button>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {message.name}
              </h2>
              <StatusBadge tone={message.status} label={message.status} dot />
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="font-mono text-[11px]">{message.email}</span>
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                title="Copy email address"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-status-success" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
              <span>·</span>
              <span className="tabular-nums">{formatDateTime(message.created_at)}</span>
            </div>
          </div>

          <ConfirmDeleteDialog
            title="Delete message"
            description={`Permanently delete the message from ${message.name} (${message.email})? This cannot be undone.`}
            onConfirm={() => onDelete(message.id)}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete message"
                className="hover:bg-status-danger/10 hover:text-status-danger"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            }
          />
        </div>

        {message.subject && (
          <p className="mt-3 text-sm font-medium text-foreground">{message.subject}</p>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <p className="max-w-prose whitespace-pre-wrap text-sm leading-7 text-foreground/90">
          {message.message}
        </p>
      </div>

      {/* Bottom Triage Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-inset/70 px-6 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {message.status === 'unread' && (
            <Button
              size="sm"
              variant="outline"
              disabled={updating}
              onClick={() => onStatusUpdate(message.id, 'read')}
            >
              <MailOpen className="h-3.5 w-3.5" />
              Mark read
            </Button>
          )}

          {message.status !== 'replied' && (
            <Button
              size="sm"
              variant="outline"
              disabled={updating}
              onClick={() => onStatusUpdate(message.id, 'replied')}
            >
              <Reply className="h-3.5 w-3.5" />
              Mark replied
            </Button>
          )}

          {message.status !== 'archived' ? (
            <Button
              size="sm"
              variant="outline"
              disabled={updating}
              onClick={() => onStatusUpdate(message.id, 'archived')}
            >
              <Archive className="h-3.5 w-3.5" />
              Archive
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              disabled={updating}
              onClick={() => onStatusUpdate(message.id, 'read')}
            >
              <MailOpen className="h-3.5 w-3.5" />
              Move to read
            </Button>
          )}
        </div>

        <Button size="sm" asChild>
          <a href={mailtoHref}>
            <Mail className="h-3.5 w-3.5" />
            Reply via email
          </a>
        </Button>
      </div>
    </div>
  )
}
