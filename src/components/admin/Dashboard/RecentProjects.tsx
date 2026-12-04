import { Link } from 'react-router-dom'
import { ArrowRight, FolderOpen } from 'lucide-react'
import { Project } from '@/lib/types'
import { EmptyState, MediaThumbnail, StatusBadge } from '@/components/admin/shared'

interface RecentProjectsProps {
  projects: Project[]
}

export const RecentProjects = ({ projects }: RecentProjectsProps) => {
  return (
    <section className="flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Recent Projects</h2>
          <p className="text-xs text-muted-foreground">Most recently added portfolio entries</p>
        </div>
        <Link
          to="/admin/projects"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          Manage all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<FolderOpen className="h-4 w-4" />}
            title="No projects yet"
            description="Add your first project to showcase work on the portfolio."
            className="border-0 bg-transparent py-8"
          />
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                to="/admin/projects"
                className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-surface-hover sm:flex-row sm:items-stretch sm:gap-4 sm:px-5"
              >
                <MediaThumbnail
                  src={project.image_url}
                  alt={project.title}
                  className="aspect-[16/10] w-full sm:aspect-auto sm:w-32 sm:min-h-[76px] sm:self-stretch md:w-36"
                  fallbackIcon={<FolderOpen className="h-4 w-4" />}
                />
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {project.title}
                      </span>
                      {project.featured && <StatusBadge tone="featured" label="Featured" />}
                    </div>
                    <span className="shrink-0 pt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                      #{project.order_index}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {project.description}
                  </p>
                  {project.technologies.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {project.technologies.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-border bg-surface-inset px-1.5 py-0.5 text-[10px] text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 3 && (
                        <span className="text-[10px] text-muted-foreground">
                          +{project.technologies.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
