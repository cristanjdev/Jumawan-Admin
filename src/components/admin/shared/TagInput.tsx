import { useId, useState } from 'react'
import { Plus, X, AlertTriangle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface TagInputProps {
  label?: string
  hint?: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  suggestions?: string[]
  /** Optional validator returning a warning string if a tag looks unrecognized. */
  getItemWarning?: (value: string) => string | undefined
  allowCommaSplit?: boolean
  className?: string
}

export function TagInput({
  label,
  hint,
  values,
  onChange,
  placeholder = 'Type and press Enter',
  suggestions,
  getItemWarning,
  allowCommaSplit = false,
  className,
}: TagInputProps) {
  const [draft, setDraft] = useState('')
  const listId = useId()
  const inputId = useId()

  const addDraft = (raw = draft) => {
    const pieces = allowCommaSplit ? raw.split(',') : [raw]
    const next = [...values]
    let added = false
    for (const part of pieces) {
      const trimmed = part.trim()
      if (trimmed && !next.includes(trimmed)) {
        next.push(trimmed)
        added = true
      }
    }
    if (added) onChange(next)
    setDraft('')
  }

  const removeAt = (index: number) => {
    onChange(values.filter((_, i) => i !== index))
  }

  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {label}
        </Label>
      )}
      <div className="flex gap-2">
        <Input
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addDraft()
            } else if (e.key === 'Backspace' && draft === '' && values.length > 0) {
              removeAt(values.length - 1)
            }
          }}
          list={suggestions && suggestions.length > 0 ? listId : undefined}
          placeholder={placeholder}
          className="flex-1"
        />
        {suggestions && suggestions.length > 0 && (
          <datalist id={listId}>
            {suggestions
              .filter((s) => !values.includes(s))
              .map((s) => (
                <option key={s} value={s} />
              ))}
          </datalist>
        )}
        <Button type="button" variant="secondary" size="sm" onClick={() => addDraft()} className="h-9 px-3">
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {values.map((item, idx) => {
            const warning = getItemWarning?.(item)
            return (
              <span
                key={`${item}-${idx}`}
                title={warning}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs',
                  warning
                    ? 'border-status-warning/35 bg-status-warning/10 text-status-warning'
                    : 'border-border bg-secondary text-secondary-foreground'
                )}
              >
                {warning && <AlertTriangle className="h-3 w-3 shrink-0 text-status-warning" />}
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label={`Remove ${item}`}
                  className="text-muted-foreground transition-colors hover:text-status-danger"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )
          })}
        </div>
      )}

      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}
