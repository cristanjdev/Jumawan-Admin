import { Button } from '@/components/ui/button'
import { ToolCard } from './ToolCard'
import { Tool } from '@/lib/types/tools.types'
import { Blocks } from 'lucide-react'
import { EmptyState } from '@/components/admin/shared'

const CATEGORY_ORDER = ['languages', 'frameworks', 'databases', 'cloud', 'tools', 'ai', 'other'] as const

const CATEGORY_TITLES: Record<string, string> = {
  languages: 'Languages',
  frameworks: 'Frameworks & Libraries',
  databases: 'Databases',
  cloud: 'Cloud & Infrastructure',
  tools: 'Developer Tools',
  ai: 'AI & Assistants',
  other: 'Other',
}

interface ToolListProps {
  tools: Tool[]
  grouped: boolean
  hasActiveFilters: boolean
  onAdd: () => void
  onClearFilters: () => void
  onEdit: (tool: Tool) => void
  onDelete: (id: string) => Promise<void> | void
  onToggleActive: (id: string, isActive: boolean) => void
}

export function ToolList({
  tools,
  grouped,
  hasActiveFilters,
  onAdd,
  onClearFilters,
  onEdit,
  onDelete,
  onToggleActive,
}: ToolListProps) {
  if (tools.length === 0) {
    return hasActiveFilters ? (
      <EmptyState
        icon={<Blocks className="h-4 w-4" />}
        title="No matching tools"
        description="No tools matched your search query or selected filters."
        action={
          <Button variant="outline" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<Blocks className="h-4 w-4" />}
        title="No tools in your stack yet"
        description="Add languages, frameworks, databases, and developer tools shown in your portfolio marquee."
        action={
          <Button size="sm" onClick={onAdd}>
            Add first tool
          </Button>
        }
      />
    )
  }

  if (!grouped) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {tools.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleActive={onToggleActive}
          />
        ))}
      </div>
    )
  }

  // Group cleanly by canonical category order, then any extra categories alphabetically
  const buckets = new Map<string, Tool[]>()
  for (const tool of tools) {
    const key = tool.category || 'other'
    const list = buckets.get(key) ?? []
    list.push(tool)
    buckets.set(key, list)
  }

  const orderedKeys = [
    ...CATEGORY_ORDER.filter((k) => buckets.has(k)),
    ...[...buckets.keys()].filter((k) => !(CATEGORY_ORDER as readonly string[]).includes(k)).sort(),
  ]

  return (
    <div className="space-y-6">
      {orderedKeys.map((catKey) => {
        const items = buckets.get(catKey) ?? []
        const activeInGroup = items.filter((t) => t.is_active).length

        return (
          <section key={catKey} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  {CATEGORY_TITLES[catKey] ?? catKey}
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {items.length}
                </span>
              </div>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {activeInGroup} visible
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggleActive={onToggleActive}
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
