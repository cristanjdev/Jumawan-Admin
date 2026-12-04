import { Check, Loader2, ArrowUpRight } from 'lucide-react'
import { PORTRAIT_STYLES, type PortraitStyle } from '@/lib/portrait-styles'
import { PUBLIC_SITE_URL } from '@/lib/siteImage'
import { cn } from '@/lib/utils'

interface PortraitStylePickerProps {
  value: PortraitStyle
  onChange: (style: PortraitStyle) => void
  /** The style being saved right now, if any */
  saving: PortraitStyle | null
}

/** Six selectable tiles, one per portrait style, with direct live preview links */
export function PortraitStylePicker({ value, onChange, saving }: PortraitStylePickerProps) {
  return (
    <div role="radiogroup" aria-label="Portrait style" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {PORTRAIT_STYLES.map((style, index) => {
        const selected = style.id === value
        const isSaving = saving === style.id
        const previewHref = `${PUBLIC_SITE_URL}/?portrait=${style.id}`

        return (
          <div
            key={style.id}
            role="radio"
            tabIndex={0}
            aria-checked={selected}
            aria-disabled={saving !== null}
            onClick={() => !selected && saving === null && onChange(style.id)}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !selected && saving === null) {
                e.preventDefault()
                onChange(style.id)
              }
            }}
            className={cn(
              'group relative flex cursor-pointer flex-col justify-between rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              selected
                ? 'border-primary bg-primary/10 ring-1 ring-primary/25'
                : 'border-border bg-surface-inset hover:border-primary/40 hover:bg-surface-hover',
              saving !== null && 'cursor-wait opacity-80'
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-muted-foreground">
                  0{index + 1} · {style.id}
                </span>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : selected ? (
                  <span className="inline-flex items-center gap-1 rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                    <Check className="h-3 w-3" />
                    Active
                  </span>
                ) : null}
              </div>
              <div className="mt-2 text-sm font-semibold text-foreground">{style.name}</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {style.description}
              </p>
            </div>

            <div className="mt-3 pt-2.5 border-t border-border/60 flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground">
                {selected ? 'Selected style' : 'Click to select'}
              </span>
              <a
                href={previewHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Preview
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>
        )
      })}
    </div>
  )
}
