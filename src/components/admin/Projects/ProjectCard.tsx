import { Button } from '@/components/ui/button'
import { Edit, Trash2, ExternalLink, Github, FolderOpen, Star, ChevronUp, ChevronDown } from 'lucide-react'
import { Project } from '@/lib/types'
import { ConfirmDeleteDialog, MediaThumbnail, StatusBadge } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

interface ProjectCardProps {
  project: Project
  index: number
  total: number
  canReorder: boolean
  onEdit: (project: Project) => void
  onDelete: (id: string) => Promise<void> | void
  onToggleFeatured: (project: Project) => void
  onMove?: (index: number, delta: -1 | 1) => void
}

export const ProjectCard = ({
  project,
  index,
  total,
  canReorder,
  onEdit,
  onDelete,
  onToggleFeatured,
  onMove,
}: ProjectCardProps) => {
  return (
    <div className="group flex flex-col gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-hover sm:flex-row sm:items-stretch sm:gap-4">
      {/* Optional reorder handle */}
      {canReorder && onMove && (
        <div className="hidden shrink-0 flex-col justify-center sm:-mr-1 sm:flex">
          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            aria-label={`Move ${project.title} up`}
            className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-25"
          >
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            aria-label={`Move ${project.title} down`}
            className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-25"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Left: responsive full-height thumbnail */}
      <MediaThumbnail
        src={project.image_url}
        alt={project.title}
        className="aspect-[16/10] w-full sm:aspect-auto sm:w-36 sm:min-h-[88px] sm:self-stretch md:w-44"
        fallbackIcon={<FolderOpen className="h-5 w-5" />}
      />

      {/* Middle: title, metadata, summary, stack */}
      <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(project)}
            className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            {project.title}
          </button>
          {project.category && <StatusBadge tone="neutral" label={project.category} />}
          {project.year && (
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {project.year}
            </span>
          )}
          {project.featured && <StatusBadge tone="featured" label="Featured" />}
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {project.description}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {project.technologies.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="rounded border border-border bg-surface-inset px-1.5 py-0.5 text-[11px] text-muted-foreground"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 5 && (
            <span className="text-[11px] text-muted-foreground">
              +{project.technologies.length - 5} more
            </span>
          )}
        </div>
      </div>

      {/* Right: links, feature star, order, edit/delete */}
      <div className="flex shrink-0 items-center justify-between gap-1 sm:flex-col sm:items-end sm:justify-between">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onToggleFeatured(project)}
            aria-label={project.featured ? 'Remove from featured' : 'Mark as featured'}
            title={project.featured ? 'Remove from featured' : 'Mark as featured'}
            className={cn(
              project.featured
                ? 'text-status-warning hover:bg-status-warning/10 hover:text-status-warning'
                : 'text-muted-foreground hover:text-status-warning'
            )}
          >
            <Star className={cn('h-3.5 w-3.5', project.featured && 'fill-current')} />
          </Button>

          {project.live_url && (
            <Button variant="ghost" size="icon" asChild title="Open live demo">
              <a href={project.live_url} target="_blank" rel="noopener noreferrer" aria-label="Open live demo">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          )}

          {project.github_url && (
            <Button variant="ghost" size="icon" asChild title="Open GitHub repository">
              <a href={project.github_url} target="_blank" rel="noopener noreferrer" aria-label="Open GitHub">
                <Github className="h-3.5 w-3.5" />
              </a>
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onEdit(project)}
            aria-label={`Edit ${project.title}`}
            title="Edit"
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>

          <ConfirmDeleteDialog
            title="Delete project"
            itemName={project.title}
            onConfirm={() => onDelete(project.id)}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Delete ${project.title}`}
                title="Delete"
                className="hover:bg-status-danger/10 hover:text-status-danger"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            }
          />
        </div>

        <span className="font-mono text-[11px] tabular-nums text-muted-foreground/80">
          order #{project.order_index}
        </span>
      </div>
    </div>
  )
}
