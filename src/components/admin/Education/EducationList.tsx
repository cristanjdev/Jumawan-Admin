import { Education } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Edit, Trash2, GraduationCap, MapPin } from 'lucide-react'
import { ConfirmDeleteDialog, MediaThumbnail, StatusBadge } from '@/components/admin/shared'

interface EducationListProps {
  education: Education[]
  onEdit: (education: Education) => void
  onDelete: (id: string) => Promise<void> | void
}

export const EducationList = ({ education, onEdit, onDelete }: EducationListProps) => (
  <div className="space-y-4">
    {education.map((edu) => {
      const recognitions = edu.achievements.filter((a) => a.group === 'Recognition')
      const leadership = edu.achievements.filter((a) => a.group === 'Leadership & activities')

      return (
        <article
          key={edu.id}
          className="grid overflow-hidden rounded-lg border border-border bg-card shadow-surface transition-colors hover:border-primary/35 md:grid-cols-[240px_1fr]"
        >
          {/* Left Campus Photo Panel */}
          <div className="relative border-b border-border bg-surface-inset md:border-b-0 md:border-r">
            <MediaThumbnail
              src={edu.image_url}
              alt={edu.school}
              className="aspect-[16/10] w-full rounded-none border-0 md:aspect-auto md:h-full md:min-h-[210px]"
              fallbackIcon={
                <div className="flex flex-col items-center gap-1.5 px-4 text-center">
                  <GraduationCap className="h-5 w-5" />
                  <span className="text-[11px] text-muted-foreground">No photo uploaded</span>
                </div>
              }
            />
            <span className="absolute left-3 top-3 rounded-md border border-border bg-background/85 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground backdrop-blur-sm">
              #{edu.order_index}
            </span>
          </div>

          {/* Right Editorial Details */}
          <div className="flex min-w-0 flex-col justify-between p-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(edu)}
                      className="text-left text-base font-semibold tracking-tight text-foreground transition-colors hover:text-primary"
                    >
                      {edu.degree}
                    </button>
                    <StatusBadge tone="neutral" label={edu.level} />
                    {edu.honors && <StatusBadge tone="featured" label={edu.honors} />}
                    {!edu.image_url && <StatusBadge tone="warning" label="Photo missing" />}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/90">{edu.school}</span>
                    <span>·</span>
                    <span className="font-mono text-[11px] tabular-nums">{edu.period}</span>
                    {edu.status && (
                      <>
                        <span>·</span>
                        <span>{edu.status}</span>
                      </>
                    )}
                    {edu.gpa && (
                      <>
                        <span>·</span>
                        <span className="font-mono text-[11px]">GPA {edu.gpa}</span>
                      </>
                    )}
                    {edu.location && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {edu.location}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(edu)}
                    aria-label={`Edit ${edu.degree}`}
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <ConfirmDeleteDialog
                    title="Delete education entry"
                    itemName={edu.degree}
                    onConfirm={() => onDelete(edu.id)}
                    trigger={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${edu.degree}`}
                        className="hover:bg-status-danger/10 hover:text-status-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    }
                  />
                </div>
              </div>

              {edu.description && (
                <p className="text-xs leading-relaxed text-muted-foreground">{edu.description}</p>
              )}

              {/* Inline Coursework */}
              {edu.coursework.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Key Coursework ({edu.coursework.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {edu.coursework.map((course) => (
                      <span
                        key={course}
                        className="rounded border border-border bg-surface-inset px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Inline Grouped Recognitions & Leadership */}
              {edu.achievements.length > 0 && (
                <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
                  {recognitions.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Recognition ({recognitions.length})
                      </h4>
                      <ul className="space-y-1 text-xs">
                        {recognitions.map((item, idx) => (
                          <li key={idx} className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-foreground/90">{item.title}</span>
                            {item.detail && (
                              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                                {item.detail}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {leadership.length > 0 && (
                    <div className="space-y-1">
                      <h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Leadership &amp; Activities ({leadership.length})
                      </h4>
                      <ul className="space-y-1 text-xs">
                        {leadership.map((item, idx) => (
                          <li key={idx} className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-foreground/90">{item.title}</span>
                            {item.detail && (
                              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                                {item.detail}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </article>
      )
    })}
  </div>
)
