import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Tool } from '@/lib/types/tools.types'
import { Edit2, Trash2, Blocks } from 'lucide-react'
import { ConfirmDeleteDialog, MediaThumbnail } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

const CATEGORY_LABELS: Record<string, string> = {
  languages: 'Languages',
  frameworks: 'Frameworks',
  tools: 'Tools',
  databases: 'Databases',
  cloud: 'Cloud',
  ai: 'AI',
  other: 'Other',
}

interface ToolCardProps {
  tool: Tool
  onEdit: (tool: Tool) => void
  onDelete: (id: string) => Promise<void> | void
  onToggleActive: (id: string, isActive: boolean) => void
}

export function ToolCard({ tool, onEdit, onDelete, onToggleActive }: ToolCardProps) {
  const categoryLabel = CATEGORY_LABELS[tool.category] ?? tool.category

  return (
    <div
      className={cn(
        'flex flex-col justify-between rounded-lg border border-border bg-card p-3.5 shadow-surface transition-colors hover:border-primary/35',
        !tool.is_active && 'opacity-60'
      )}
    >
      {/* Top: Icon well + Always-visible Name & Category */}
      <div className="flex items-center gap-3">
        <MediaThumbnail
          src={tool.icon_url}
          alt={tool.name}
          fit="contain"
          className="h-10 w-10 bg-secondary/75"
          fallbackIcon={<Blocks className="h-4 w-4" />}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground" title={tool.name}>
            {tool.name}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">{categoryLabel}</p>
        </div>
      </div>

      {/* Bottom: Always-accessible visibility toggle + Edit / Delete */}
      <div className="mt-3.5 flex items-center justify-between border-t border-border/70 pt-2.5">
        <div className="flex items-center gap-2">
          <Switch
            checked={tool.is_active}
            onCheckedChange={(checked) => onToggleActive(tool.id, checked)}
            aria-label={`Toggle visibility for ${tool.name}`}
          />
          <span className="text-[11px] text-muted-foreground">
            {tool.is_active ? 'Visible' : 'Hidden'}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onEdit(tool)}
            aria-label={`Edit ${tool.name}`}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <ConfirmDeleteDialog
            title="Delete tool"
            itemName={tool.name}
            onConfirm={() => onDelete(tool.id)}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 hover:bg-status-danger/10 hover:text-status-danger"
                aria-label={`Delete ${tool.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            }
          />
        </div>
      </div>
    </div>
  )
}
