import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FormSectionProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

export function FormSection({ title, description, children, className }: FormSectionProps) {
  return (
    <section className={cn('space-y-3', className)}>
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground/80">{description}</p>
        )}
      </div>
      <div className="space-y-3.5">{children}</div>
    </section>
  )
}

interface FormActionsFooterProps {
  children: ReactNode
  className?: string
}

export function FormActionsFooter({ children, className }: FormActionsFooterProps) {
  return (
    <div
      className={cn(
        'sticky bottom-0 -mx-6 mt-6 flex items-center justify-end gap-2 border-t border-border bg-card/95 px-6 py-3.5 backdrop-blur-sm',
        className
      )}
    >
      {children}
    </div>
  )
}
