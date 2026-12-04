import { useId, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface BulletListEditorProps {
  label: string
  hint?: string
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: string
  className?: string
}

/**
 * Vertical bullet list editor for full-sentence entries (achievements, responsibilities),
 * keeping multi-word text readable instead of squashing sentences into inline badges.
 */
export function BulletListEditor({
  label,
  hint,
  items,
  onChange,
  placeholder = 'Add an item and press Enter',
  className,
}: BulletListEditorProps) {
  const [draft, setDraft] = useState('')
  const inputId = useId()

  const addItem = () => {
    const trimmed = draft.trim()
    if (!trimmed) return
    onChange([...items, trimmed])
    setDraft('')
  }

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  const remove = (index: number) => {
    onChange(items.filter((_, i) => i !== index))
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <Label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {label}
        </Label>
        <span className="tabular-nums text-[11px] text-muted-foreground">
          {items.length} {items.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      <div className="flex gap-2">
        <Input
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addItem()
            }
          }}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button type="button" variant="secondary" size="sm" onClick={addItem} className="h-9 px-3">
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      {items.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-md border border-border bg-surface-inset">
          {items.map((item, idx) => (
            <li key={`${idx}-${item.slice(0, 16)}`} className="flex items-start gap-2.5 px-3 py-2 text-xs">
              <span className="mt-0.5 w-4 shrink-0 font-mono text-[11px] text-muted-foreground">
                {idx + 1}.
              </span>
              <span className="min-w-0 flex-1 leading-relaxed text-foreground">{item}</span>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move item up"
                  className="rounded p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label="Move item down"
                  className="rounded p-1 text-muted-foreground hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  aria-label="Remove item"
                  className="rounded p-1 text-muted-foreground hover:bg-status-danger/10 hover:text-status-danger"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}
