import { HeroSetting } from '@/lib/types/hero.types'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { ChevronUp, ChevronDown, Edit2, Trash2, Tag } from 'lucide-react'
import { ConfirmDeleteDialog, EmptyState, StatusBadge } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

interface HeroBadgeListProps {
  badges: HeroSetting[]
  loading: boolean
  onEdit: (badge: HeroSetting) => void
  onDelete: (id: string) => Promise<void> | void
  onToggleActive: (id: string, isActive: boolean) => void
  onReorder: (items: { id: string; order_index: number }[]) => void
}

export function HeroBadgeList({
  badges,
  loading,
  onEdit,
  onDelete,
  onToggleActive,
  onReorder,
}: HeroBadgeListProps) {
  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= badges.length) return
    const next = [...badges]
    ;[next[index], next[target]] = [next[target], next[index]]
    onReorder(next.map((b, i) => ({ id: b.id, order_index: i })))
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-md bg-muted/60" />
        ))}
      </div>
    )
  }

  if (badges.length === 0) {
    return (
      <EmptyState
        icon={<Tag className="h-4 w-4" />}
        title="No role badges yet"
        description="Add short role titles (e.g. Full-Stack Developer) that appear below your name in the hero."
      />
    )
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface-inset">
      {badges.map((badge, index) => (
        <li
          key={badge.id}
          className={cn(
            'flex items-center gap-3 px-3.5 py-2.5 transition-colors hover:bg-surface-hover',
            !badge.is_active && 'opacity-60'
          )}
        >
          {/* Working Up/Down Reorder */}
          <div className="flex flex-col">
            <button
              type="button"
              onClick={() => move(index, -1)}
              disabled={index === 0}
              aria-label={`Move ${badge.value} up`}
              className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-25"
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => move(index, 1)}
              disabled={index === badges.length - 1}
              aria-label={`Move ${badge.value} down`}
              className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-25"
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>

          <span className="w-6 shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
            #{index + 1}
          </span>

          <div className="min-w-0 flex-1 flex flex-wrap items-center gap-2">
            <span className="truncate text-sm font-medium text-foreground">{badge.value}</span>
            <StatusBadge
              tone={badge.is_active ? 'active' : 'hidden'}
              label={badge.is_active ? 'Visible' : 'Hidden'}
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Switch
              checked={badge.is_active}
              onCheckedChange={(checked) => onToggleActive(badge.id, checked)}
              aria-label={`Toggle visibility for ${badge.value}`}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(badge)}
              aria-label={`Edit ${badge.value}`}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
            <ConfirmDeleteDialog
              title="Delete role badge"
              itemName={badge.value}
              onConfirm={() => onDelete(badge.id)}
              trigger={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${badge.value}`}
                  className="hover:bg-status-danger/10 hover:text-status-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              }
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
