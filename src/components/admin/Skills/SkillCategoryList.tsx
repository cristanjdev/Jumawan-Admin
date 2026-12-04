import { SkillCategory } from '@/lib/types/skill.types'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import {
  Edit2,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Layers,
  FolderOpen,
  AlertTriangle,
} from 'lucide-react'
import { ConfirmDeleteDialog, EmptyState, StatusBadge } from '@/components/admin/shared'
import { getSkillColorSwatch, getSkillIcon } from './skillVisuals'
import { cn } from '@/lib/utils'

interface SkillCategoryListProps {
  readonly categories: SkillCategory[]
  readonly knownProjectTitles: Set<string>
  readonly hasActiveFilters: boolean
  readonly canReorder: boolean
  readonly onAdd: () => void
  readonly onClearFilters: () => void
  readonly onEdit: (cat: SkillCategory) => void
  readonly onDelete: (id: string) => Promise<void> | void
  readonly onToggleActive: (id: string, isActive: boolean) => void
  readonly onReorder: (items: { id: string; order_index: number }[]) => void
}

export function SkillCategoryList({
  categories,
  knownProjectTitles,
  hasActiveFilters,
  canReorder,
  onAdd,
  onClearFilters,
  onEdit,
  onDelete,
  onToggleActive,
  onReorder,
}: SkillCategoryListProps) {
  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= categories.length) return
    const next = [...categories]
    ;[next[index], next[target]] = [next[target], next[index]]
    onReorder(next.map((c, i) => ({ id: c.id, order_index: i })))
  }

  if (categories.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        icon={<Layers className="h-4 w-4" />}
        title="No matching skill categories"
        description="Try adjusting your search term or visibility filter."
        action={
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<Layers className="h-4 w-4" />}
        title="No skill categories yet"
        description="Group your technical capabilities and connect each one to projects that demonstrate it."
        action={
          <Button size="sm" onClick={onAdd}>
            Add category
          </Button>
        }
      />
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {categories.map((cat, index) => {
        const Icon = getSkillIcon(cat.icon_slug)
        const color = getSkillColorSwatch(cat.color_slug)
        const examples = cat.examples ?? []

        return (
          <article
            key={cat.id}
            className={cn(
              'flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-card shadow-surface transition-colors hover:border-primary/35',
              !cat.is_active && 'opacity-60'
            )}
          >
            {/* Card Header */}
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-surface-inset text-foreground">
                  <Icon className="h-4 w-4" />
                  <span
                    title={`Accent: ${color.label}`}
                    className={cn(
                      'absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-card',
                      color.dot
                    )}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      #{cat.order_index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEdit(cat)}
                      className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      {cat.title}
                    </button>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="tabular-nums">{cat.skills?.length ?? 0} skills</span>
                    <span>·</span>
                    <span>{cat.is_active ? 'Visible' : 'Hidden'}</span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {canReorder && (
                  <>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${cat.title} earlier`}
                      title="Move earlier"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => move(index, 1)}
                      disabled={index === categories.length - 1}
                      aria-label={`Move ${cat.title} later`}
                      title="Move later"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </>
                )}
                <Switch
                  checked={cat.is_active}
                  onCheckedChange={(checked) => onToggleActive(cat.id, checked)}
                  aria-label={`Toggle visibility for ${cat.title}`}
                  className="mx-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onEdit(cat)}
                  aria-label={`Edit ${cat.title}`}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <ConfirmDeleteDialog
                  title="Delete skill category"
                  itemName={cat.title}
                  onConfirm={() => onDelete(cat.id)}
                  trigger={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 hover:bg-status-danger/10 hover:text-status-danger"
                      aria-label={`Delete ${cat.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  }
                />
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-3 p-4">
              {cat.description ? (
                <p className="text-xs leading-relaxed text-muted-foreground">{cat.description}</p>
              ) : (
                <p className="text-xs italic text-muted-foreground/60">No description added yet.</p>
              )}

              {(cat.skills?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {cat.skills.map((skill, idx) => (
                    <span
                      key={`${cat.id}-${skill}-${idx}`}
                      className="rounded border border-border bg-surface-inset px-2 py-0.5 text-[11px] text-foreground/85"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Footer: Linked Project Examples */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-inset/50 px-4 py-2.5 text-[11px]">
              {examples.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <FolderOpen className="h-3 w-3" />
                    See it in:
                  </span>
                  {examples.map((title, idx) => {
                    const unmatched =
                      knownProjectTitles.size > 0 && !knownProjectTitles.has(title)
                    return (
                      <span
                        key={`${cat.id}-ex-${idx}`}
                        title={
                          unmatched
                            ? 'No project currently has this exact title; it will not link on the portfolio.'
                            : undefined
                        }
                        className={cn(
                          'inline-flex items-center gap-1 rounded border px-1.5 py-0.5',
                          unmatched
                            ? 'border-status-warning/35 bg-status-warning/10 text-status-warning'
                            : 'border-border bg-card text-foreground/85'
                        )}
                      >
                        {unmatched && <AlertTriangle className="h-3 w-3 text-status-warning" />}
                        {title}
                      </span>
                    )
                  })}
                </div>
              ) : (
                <span className="text-muted-foreground/70">No linked projects</span>
              )}
              {!cat.is_active && <StatusBadge tone="hidden" label="Hidden" />}
            </div>
          </article>
        )
      })}
    </div>
  )
}
