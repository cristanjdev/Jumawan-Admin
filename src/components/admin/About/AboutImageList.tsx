import { AboutSectionImage } from '@/lib/types/about.types'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, ArrowRight, Edit2, Trash2, Images } from 'lucide-react'
import { ConfirmDeleteDialog, EmptyState, MediaThumbnail, StatusBadge } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

interface AboutImageListProps {
  readonly images: AboutSectionImage[]
  readonly canReorder?: boolean
  readonly onAdd: () => void
  readonly onEdit: (img: AboutSectionImage) => void
  readonly onDelete: (id: string) => Promise<void> | void
  readonly onToggleActive: (id: string, isActive: boolean) => void
  readonly onReorder: (items: { id: string; order_index: number }[]) => void
}

export function AboutImageList({
  images,
  canReorder = true,
  onAdd,
  onEdit,
  onDelete,
  onToggleActive,
  onReorder,
}: AboutImageListProps) {
  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= images.length) return
    const next = [...images]
    ;[next[index], next[target]] = [next[target], next[index]]
    onReorder(next.map((img, i) => ({ id: img.id, order_index: i })))
  }

  if (images.length === 0) {
    return (
      <EmptyState
        icon={<Images className="h-4 w-4" />}
        title="No carousel photos yet"
        description="Upload photos that cycle through the About section slideshow on your portfolio."
        action={
          <Button size="sm" onClick={onAdd}>
            Add first photo
          </Button>
        }
      />
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {images.map((img, index) => (
        <div
          key={img.id}
          className={cn(
            'flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-surface transition-colors hover:border-primary/35',
            !img.is_active && 'opacity-65'
          )}
        >
          {/* Visual slide preview */}
          <div className="relative aspect-[16/10] w-full border-b border-border bg-surface-inset">
            <MediaThumbnail
              src={img.image_url}
              alt={img.label || `Slide ${index + 1}`}
              className="absolute inset-0 rounded-none border-0"
              fallbackIcon={<Images className="h-5 w-5" />}
            />
            <span className="absolute left-2.5 top-2.5 rounded-md border border-border bg-background/85 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground backdrop-blur-sm">
              #{index + 1}
            </span>
          </div>

          {/* Slide metadata & actions */}
          <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {img.label || 'Untitled slide'}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Position {index + 1} of {images.length}
                </p>
              </div>
              <StatusBadge
                tone={img.is_active ? 'active' : 'hidden'}
                label={img.is_active ? 'Visible' : 'Hidden'}
              />
            </div>

            <div className="flex items-center justify-between border-t border-border pt-2.5">
              {/* Reorder arrows */}
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => move(index, -1)}
                  disabled={!canReorder || index === 0}
                  aria-label="Move earlier"
                  title={canReorder ? 'Move earlier' : 'Switch filter to All to reorder'}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => move(index, 1)}
                  disabled={!canReorder || index === images.length - 1}
                  aria-label="Move later"
                  title={canReorder ? 'Move later' : 'Switch filter to All to reorder'}
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Visibility + Edit + Delete */}
              <div className="flex items-center gap-1.5">
                <Switch
                  checked={img.is_active}
                  onCheckedChange={(checked) => onToggleActive(img.id, checked)}
                  aria-label={`Toggle visibility for ${img.label || 'slide'}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onEdit(img)}
                  aria-label={`Edit ${img.label || 'slide'}`}
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <ConfirmDeleteDialog
                  title="Delete carousel photo"
                  itemName={img.label || `Slide #${index + 1}`}
                  onConfirm={() => onDelete(img.id)}
                  trigger={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 hover:bg-status-danger/10 hover:text-status-danger"
                      aria-label={`Delete ${img.label || 'slide'}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  }
                />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
