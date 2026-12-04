import { ProjectCard } from './ProjectCard'
import { Project } from '@/lib/types'
import { FolderOpen, Star, ExternalLink, Github, Edit, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDeleteDialog, EmptyState, MediaThumbnail, StatusBadge } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

interface ProjectListProps {
  projects: Project[]
  viewMode: 'list' | 'grid'
  hasActiveFilters: boolean
  canReorder: boolean
  onAdd: () => void
  onClearFilters: () => void
  onEdit: (project: Project) => void
  onDelete: (id: string) => Promise<void> | void
  onToggleFeatured: (project: Project) => void
  onMove?: (index: number, delta: -1 | 1) => void
}

export const ProjectList = ({
  projects,
  viewMode,
  hasActiveFilters,
  canReorder,
  onAdd,
  onClearFilters,
  onEdit,
  onDelete,
  onToggleFeatured,
  onMove,
}: ProjectListProps) => {
  if (projects.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        icon={<FolderOpen className="h-4 w-4" />}
        title="No matching projects"
        description="Try adjusting your search query or clearing the category filter."
        action={
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<FolderOpen className="h-4 w-4" />}
        title="No projects yet"
        description="Add your first portfolio project with cover image, stack tags, and links."
        action={
          <Button size="sm" onClick={onAdd}>
            Add project
          </Button>
        }
      />
    )
  }

  if (viewMode === 'grid') {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <article
            key={project.id}
            className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-surface transition-colors hover:border-primary/35"
          >
            <div className="relative aspect-[16/9] w-full border-b border-border bg-surface-inset">
              <MediaThumbnail
                src={project.image_url}
                alt={project.title}
                className="absolute inset-0 rounded-none border-0"
                fallbackIcon={<FolderOpen className="h-6 w-6" />}
              />
              <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                <span className="rounded-md border border-border bg-background/85 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground backdrop-blur-sm">
                  #{project.order_index}
                </span>
                {project.category && (
                  <span className="rounded-md border border-border bg-background/85 px-2 py-0.5 text-[11px] font-medium text-foreground backdrop-blur-sm">
                    {project.category}
                  </span>
                )}
              </div>
              {project.featured && (
                <div className="absolute right-3 top-3">
                  <StatusBadge
                    tone="featured"
                    label="Featured"
                    className="bg-background/85 backdrop-blur-sm"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between gap-3 p-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(project)}
                    className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                  >
                    {project.title}
                  </button>
                  {project.year && (
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
                      {project.year}
                    </span>
                  )}
                </div>
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {project.description}
                </p>
                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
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
                        +{project.technologies.length - 5}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onToggleFeatured(project)}
                    className={cn(
                      'h-7 px-2 text-xs',
                      project.featured
                        ? 'text-status-warning hover:bg-status-warning/10 hover:text-status-warning'
                        : 'text-muted-foreground hover:text-status-warning'
                    )}
                  >
                    <Star className={cn('h-3.5 w-3.5', project.featured && 'fill-current')} />
                    {project.featured ? 'Featured' : 'Feature'}
                  </Button>
                </div>

                <div className="flex items-center gap-1">
                  {project.live_url && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild title="Live demo">
                      <a href={project.live_url} target="_blank" rel="noopener noreferrer" aria-label="Live demo">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                  {project.github_url && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild title="Source code">
                      <a href={project.github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                        <Github className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onEdit(project)}
                    aria-label={`Edit ${project.title}`}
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
                        className="h-7 w-7 hover:bg-status-danger/10 hover:text-status-danger"
                        aria-label={`Delete ${project.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    }
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-surface">
      <div className="hidden items-center justify-between border-b border-border bg-surface-inset/70 px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:flex">
        <span>Project &amp; Stack</span>
        <span>Links &amp; Actions</span>
      </div>
      <div className="divide-y divide-border">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            total={projects.length}
            canReorder={canReorder}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleFeatured={onToggleFeatured}
            onMove={onMove}
          />
        ))}
      </div>
    </div>
  )
}
