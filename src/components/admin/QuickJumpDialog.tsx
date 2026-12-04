import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ArrowUpRight, Globe, Plus, Search, CornerDownLeft, Sun, Moon } from 'lucide-react'
import { ADMIN_NAV_GROUPS } from './navigation'
import { PUBLIC_SITE_URL } from '@/lib/siteImage'
import { prefetchRoute } from '@/lib/routePrefetch'
import { useThemeStore } from '@/stores/useThemeStore'
import { cn } from '@/lib/utils'

interface CommandEntry {
  id: string
  group: string
  label: string
  keywords: string
  icon: React.ComponentType<{ className?: string }>
  run: () => void
}

interface QuickJumpDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestPublish: () => void
}

export function QuickJumpDialog({
  open,
  onOpenChange,
  onRequestPublish,
}: QuickJumpDialogProps) {
  const navigate = useNavigate()
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onOpenChange])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
    }
  }, [open])

  const entries = useMemo<CommandEntry[]>(() => {
    const navEntries: CommandEntry[] = ADMIN_NAV_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        id: `nav-${item.path}`,
        group: group.label,
        label: item.label,
        keywords: `${group.label} ${item.label} ${item.path}`.toLowerCase(),
        icon: item.icon,
        run: () => {
          navigate(item.path)
          onOpenChange(false)
        },
      }))
    )

    const actionEntries: CommandEntry[] = [
      {
        id: 'act-new-project',
        group: 'Quick Actions',
        label: 'New Project',
        keywords: 'add create project case study',
        icon: Plus,
        run: () => {
          navigate('/admin/projects?new=1')
          onOpenChange(false)
        },
      },
      {
        id: 'act-new-cert',
        group: 'Quick Actions',
        label: 'Add Certificate',
        keywords: 'add create certificate award recognition',
        icon: Plus,
        run: () => {
          navigate('/admin/certificates?new=1')
          onOpenChange(false)
        },
      },
      {
        id: 'act-publish',
        group: 'Quick Actions',
        label: 'Publish Site to Vercel',
        keywords: 'deploy rebuild live snapshot publish',
        icon: Globe,
        run: () => {
          onOpenChange(false)
          onRequestPublish()
        },
      },
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: theme === 'dark' ? 'Switch to Aqua Light theme' : 'Switch to Aqua Dark theme',
        keywords: 'theme dark light aqua mode appearance color',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => {
          toggleTheme()
          onOpenChange(false)
        },
      },
      {
        id: 'act-live-site',
        group: 'Quick Actions',
        label: `Open ${PUBLIC_SITE_URL.replace(/^https?:\/\//, '')}`,
        keywords: 'preview public website open live',
        icon: ArrowUpRight,
        run: () => {
          window.open(PUBLIC_SITE_URL, '_blank', 'noopener,noreferrer')
          onOpenChange(false)
        },
      },
    ]

    return [...actionEntries, ...navEntries]
  }, [navigate, onOpenChange, onRequestPublish, theme, toggleTheme])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    return entries.filter(
      (entry) =>
        entry.label.toLowerCase().includes(q) || entry.keywords.includes(q)
    )
  }, [entries, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length
      )
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault()
      filtered[activeIndex].run()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Quick Jump Command Palette</DialogTitle>
        <div className="flex items-center gap-2.5 border-b border-border py-3 pl-4 pr-12">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a page or run an action…"
            autoFocus
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No matching pages or actions.
            </p>
          ) : (
            filtered.map((entry, idx) => {
              const Icon = entry.icon
              const active = idx === activeIndex
              const prevGroup = idx > 0 ? filtered[idx - 1].group : null
              const showGroupHeader = entry.group !== prevGroup

              return (
                <div key={entry.id}>
                  {showGroupHeader && (
                    <p className="px-2.5 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/75 first:pt-1">
                      {entry.group}
                    </p>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => {
                      setActiveIndex(idx)
                      if (entry.id.startsWith('nav-')) prefetchRoute(entry.id.replace('nav-', ''))
                    }}
                    onClick={entry.run}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors',
                      active
                        ? 'bg-primary/12 text-foreground'
                        : 'text-muted-foreground hover:bg-surface-hover hover:text-foreground'
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={cn('h-3.5 w-3.5', active ? 'text-primary' : 'text-muted-foreground')} />
                      <span className="font-medium">{entry.label}</span>
                    </span>
                    {active && <CornerDownLeft className="h-3 w-3 text-muted-foreground" />}
                  </button>
                </div>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-surface-inset px-4 py-2 text-[11px] text-muted-foreground">
          <span>Use ↑↓ arrows to navigate</span>
          <span>Enter to select</span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
