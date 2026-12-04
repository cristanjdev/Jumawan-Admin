import { useState } from 'react'
import { WorkExperience } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Edit, Trash2, Briefcase, ChevronDown, MapPin, Users } from 'lucide-react'
import { ConfirmDeleteDialog, EmptyState, MediaThumbnail, StatusBadge } from '@/components/admin/shared'
import { cn, formatMonthYear } from '@/lib/utils'

interface WorkExperienceListProps {
  experiences: WorkExperience[]
  onAdd: () => void
  onEdit: (experience: WorkExperience) => void
  onDelete: (id: string) => Promise<void> | void
}

export const WorkExperienceList = ({
  experiences,
  onAdd,
  onEdit,
  onDelete,
}: WorkExperienceListProps) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({})

  const toggleExpand = (id: string) =>
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))

  if (experiences.length === 0) {
    return (
      <EmptyState
        icon={<Briefcase className="h-4 w-4" />}
        title="No work experience yet"
        description="Add roles, internships, or freelance engagements shown in the Experience section."
        action={
          <Button size="sm" onClick={onAdd}>
            Add experience
          </Button>
        }
      />
    )
  }

  return (
    <div className="relative space-y-5 sm:pl-7">
      {/* Subtle vertical career timeline spine on sm+ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-[11px] top-6 hidden w-px bg-border sm:block"
      />

      {experiences.map((exp) => {
        const expanded = Boolean(expandedIds[exp.id])
        const hasDetails = exp.achievements.length > 0 || exp.responsibilities.length > 0

        return (
          <div key={exp.id} className="relative">
            {/* Timeline node */}
            <span
              aria-hidden="true"
              className={cn(
                'absolute -left-7 top-6 hidden h-[11px] w-[11px] translate-x-[6px] rounded-full border-2 border-background sm:block',
                exp.current ? 'bg-status-success' : 'bg-primary/50 ring-1 ring-border'
              )}
            />

            <article className="overflow-hidden rounded-lg border border-border bg-card shadow-surface transition-colors hover:border-primary/35">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-stretch">
                <MediaThumbnail
                  src={exp.image_url}
                  alt={exp.company}
                  className="aspect-[16/10] w-full sm:aspect-auto sm:w-40 sm:min-h-[108px] sm:self-stretch md:w-48"
                  fallbackIcon={<Briefcase className="h-5 w-5" />}
                />

                <div className="flex min-w-0 flex-1 flex-col justify-center space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(exp)}
                          className="truncate text-left text-base font-semibold tracking-tight text-foreground transition-colors hover:text-primary"
                        >
                          {exp.position}
                        </button>
                        <StatusBadge tone="neutral" label={exp.type} />
                        {exp.current && <StatusBadge tone="active" label="Current" dot />}
                        {!exp.image_url && <StatusBadge tone="warning" label="No photo" />}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground/90">{exp.company}</span>
                        <span>·</span>
                        <span className="font-mono text-[11px] tabular-nums">
                          {formatMonthYear(exp.start_date)} –{' '}
                          {exp.current ? 'Present' : exp.end_date ? formatMonthYear(exp.end_date) : 'N/A'}
                        </span>
                        {exp.duration && (
                          <>
                            <span>·</span>
                            <span>{exp.duration}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="mr-1 font-mono text-[11px] tabular-nums text-muted-foreground/80">
                        #{exp.order_index}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(exp)}
                        aria-label={`Edit ${exp.position} at ${exp.company}`}
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <ConfirmDeleteDialog
                        title="Delete work experience"
                        itemName={`${exp.position} at ${exp.company}`}
                        onConfirm={() => onDelete(exp.id)}
                        trigger={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${exp.position} at ${exp.company}`}
                            className="hover:bg-status-danger/10 hover:text-status-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        }
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {exp.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {exp.location}
                      </span>
                    )}
                    {exp.team_size && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {exp.team_size}
                      </span>
                    )}
                    {exp.company_size && <span>{exp.company_size}</span>}
                  </div>

                  {exp.technologies.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {exp.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-border bg-surface-inset px-1.5 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Inline collapsible details preview */}
              {hasDetails && (
                <div className="border-t border-border bg-surface-inset/50">
                  <button
                    type="button"
                    onClick={() => toggleExpand(exp.id)}
                    className="flex w-full items-center justify-between px-5 py-2.5 text-left text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="tabular-nums">
                      {exp.achievements.length}{' '}
                      {exp.achievements.length === 1 ? 'achievement' : 'achievements'} ·{' '}
                      {exp.responsibilities.length}{' '}
                      {exp.responsibilities.length === 1 ? 'responsibility' : 'responsibilities'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium">
                      {expanded ? 'Hide details' : 'Preview bullets'}
                      <ChevronDown
                        className={cn(
                          'h-3.5 w-3.5 transition-transform',
                          expanded && 'rotate-180'
                        )}
                      />
                    </span>
                  </button>

                  {expanded && (
                    <div className="grid gap-5 border-t border-border px-5 py-4 md:grid-cols-2">
                      {exp.achievements.length > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Key Achievements
                          </h4>
                          <ul className="space-y-1.5 text-xs leading-relaxed text-foreground/90">
                            {exp.achievements.map((item, i) => (
                              <li key={i} className="flex gap-2">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {exp.responsibilities.length > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Responsibilities
                          </h4>
                          <ul className="space-y-1.5 text-xs leading-relaxed text-foreground/90">
                            {exp.responsibilities.map((item, i) => (
                              <li key={i} className="flex gap-2">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </article>
          </div>
        )
      })}
    </div>
  )
}
