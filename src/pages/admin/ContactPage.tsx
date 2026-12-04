import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Search, X } from 'lucide-react'
import { MessageList } from '@/components/admin/Contact/MessageList'
import { MessageCard } from '@/components/admin/Contact/MessageCard'
import { useContactMessages, useUpdateMessageStatus, useDeleteMessage } from '@/hooks/useContact'
import { useToast } from '@/hooks/use-toast'
import { ContactMessage, MessageStatus } from '@/lib/types'
import { PageHeader, PageSkeleton, StatusBadge } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

const VALID_FILTERS = new Set<MessageStatus | 'all'>(['all', 'unread', 'read', 'replied', 'archived'])

export const ContactPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialStatus = searchParams.get('status') as MessageStatus | 'all' | null
  const initialId = searchParams.get('id')

  const [statusFilter, setStatusFilter] = useState<MessageStatus | 'all'>(
    initialStatus && VALID_FILTERS.has(initialStatus) ? initialStatus : 'all'
  )
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(initialId)
  const [mobileShowDetail, setMobileShowDetail] = useState(Boolean(initialId))

  const { data: messagesData, isLoading } = useContactMessages(1, 200, 'all')
  const updateStatus = useUpdateMessageStatus()
  const deleteMessage = useDeleteMessage()
  const { toast } = useToast()

  const allMessages = messagesData?.data || []

  const counts = useMemo(() => {
    const map: Record<MessageStatus | 'all', number> = {
      all: allMessages.length,
      unread: 0,
      read: 0,
      replied: 0,
      archived: 0,
    }
    for (const msg of allMessages) {
      map[msg.status] = (map[msg.status] || 0) + 1
    }
    return map
  }, [allMessages])

  const filteredMessages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return allMessages.filter((message) => {
      if (statusFilter !== 'all' && message.status !== statusFilter) return false
      if (!q) return true
      return (
        message.name.toLowerCase().includes(q) ||
        message.email.toLowerCase().includes(q) ||
        message.message.toLowerCase().includes(q) ||
        (message.subject ?? '').toLowerCase().includes(q)
      )
    })
  }, [allMessages, statusFilter, searchTerm])

  // Keep a valid message selected on desktop
  useEffect(() => {
    if (filteredMessages.length === 0) {
      setSelectedId(null)
      return
    }
    if (!selectedId || !filteredMessages.some((m) => m.id === selectedId)) {
      setSelectedId(filteredMessages[0].id)
    }
  }, [filteredMessages, selectedId])

  // Seamless ↑ / ↓ keyboard triage when not focused in an input
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (filteredMessages.length === 0) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return
      }
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
      event.preventDefault()
      const idx = filteredMessages.findIndex((m) => m.id === selectedId)
      const nextIdx =
        event.key === 'ArrowDown'
          ? idx < 0
            ? 0
            : Math.min(filteredMessages.length - 1, idx + 1)
          : idx <= 0
            ? 0
            : idx - 1
      setSelectedId(filteredMessages[nextIdx].id)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [filteredMessages, selectedId])

  const selectedMessage = useMemo(
    () => filteredMessages.find((m) => m.id === selectedId) ?? null,
    [filteredMessages, selectedId]
  )

  const handleStatusFilterChange = (value: string) => {
    const next = value as MessageStatus | 'all'
    setStatusFilter(next)
    const params = new URLSearchParams(searchParams)
    if (next === 'all') params.delete('status')
    else params.set('status', next)
    params.delete('id')
    setSearchParams(params, { replace: true })
  }

  const handleSelectMessage = (message: ContactMessage) => {
    setSelectedId(message.id)
    setMobileShowDetail(true)
  }

  const handleStatusUpdate = async (id: string, status: MessageStatus) => {
    try {
      await updateStatus.mutateAsync({ id, status })
      toast({ title: `Marked as ${status}` })
    } catch {
      toast({
        title: 'Update failed',
        description: 'Could not update message status.',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteMessage.mutateAsync(id)
      toast({ title: 'Message deleted' })
      if (selectedId === id) {
        setSelectedId(null)
        setMobileShowDetail(false)
      }
    } catch {
      toast({
        title: 'Delete failed',
        description: 'Could not delete the message.',
        variant: 'destructive',
      })
    }
  }

  if (isLoading && allMessages.length === 0) {
    return <PageSkeleton variant="inbox" />
  }

  const hasActiveFilters = statusFilter !== 'all' || searchTerm.trim() !== ''

  return (
    <div className="space-y-5">
      <PageHeader
        title="Messages"
        description="Contact form inquiries submitted from your portfolio"
        meta={
          counts.unread > 0 ? (
            <StatusBadge tone="unread" label={`${counts.unread} unread`} dot />
          ) : (
            <StatusBadge tone="neutral" label={`${counts.all} total`} />
          )
        }
      />

      {/* Unified Single-Frame Split-Pane Mail Client */}
      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-surface">
        {/* Integrated Inbox Toolbar */}
        <div className="flex flex-col gap-3 border-b border-border bg-surface-inset/60 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={statusFilter} onValueChange={handleStatusFilterChange}>
            <TabsList className="h-auto flex-wrap">
              <TabsTrigger value="all">
                All <span className="tabular-nums text-muted-foreground">({counts.all})</span>
              </TabsTrigger>
              <TabsTrigger value="unread">
                Unread <span className="tabular-nums text-muted-foreground">({counts.unread})</span>
              </TabsTrigger>
              <TabsTrigger value="read">
                Read <span className="tabular-nums text-muted-foreground">({counts.read})</span>
              </TabsTrigger>
              <TabsTrigger value="replied">
                Replied <span className="tabular-nums text-muted-foreground">({counts.replied})</span>
              </TabsTrigger>
              <TabsTrigger value="archived">
                Archived <span className="tabular-nums text-muted-foreground">({counts.archived})</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-3">
            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search inbox…"
                className="h-8 pl-8 pr-7 text-xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <span className="hidden shrink-0 text-xs tabular-nums text-muted-foreground xl:inline">
              {filteredMessages.length} {filteredMessages.length === 1 ? 'thread' : 'threads'}
            </span>
          </div>
        </div>

        {/* Seamless Split Body */}
        <div className="grid lg:min-h-[540px] lg:grid-cols-[350px_1fr] xl:grid-cols-[380px_1fr]">
          <div
            className={cn(
              'lg:max-h-[calc(100vh-270px)] lg:overflow-y-auto lg:border-r lg:border-border',
              mobileShowDetail ? 'hidden lg:block' : 'block'
            )}
          >
            <MessageList
              messages={filteredMessages}
              selectedId={selectedId}
              hasActiveFilters={hasActiveFilters}
              onSelect={handleSelectMessage}
              onClearFilters={() => {
                setSearchTerm('')
                handleStatusFilterChange('all')
              }}
            />
          </div>

          <div
            className={cn(
              'min-w-0 lg:max-h-[calc(100vh-270px)]',
              mobileShowDetail ? 'block' : 'hidden lg:block'
            )}
          >
            <MessageCard
              message={selectedMessage}
              updating={updateStatus.isPending}
              onStatusUpdate={handleStatusUpdate}
              onDelete={handleDelete}
              onBackMobile={() => setMobileShowDetail(false)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
