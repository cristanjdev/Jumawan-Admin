import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, AlertCircle, Layers, LayoutGrid } from 'lucide-react'
import { ToolList } from '@/components/admin/Tools/ToolList'
import { ToolForm } from '@/components/admin/Tools/ToolForm'
import { useTools } from '@/hooks/useTools'
import { Tool, ToolFormData } from '@/lib/types/tools.types'
import { useToast } from '@/hooks/use-toast'
import {
  PageHeader,
  FilterBar,
  PageSkeleton,
  EmptyState,
  StatusBadge,
} from '@/components/admin/shared'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'languages', label: 'Languages' },
  { value: 'frameworks', label: 'Frameworks' },
  { value: 'databases', label: 'Databases' },
  { value: 'cloud', label: 'Cloud' },
  { value: 'tools', label: 'Tools' },
  { value: 'ai', label: 'AI' },
  { value: 'other', label: 'Other' },
] as const

export function ToolsPage() {
  const {
    tools,
    loading,
    error,
    createTool,
    updateTool,
    deleteTool,
    toggleToolActive,
  } = useTools()

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'hidden'>('all')
  const [grouped, setGrouped] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingTool, setEditingTool] = useState<Tool | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const { toast } = useToast()

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: tools.length }
    for (const t of tools) {
      map[t.category] = (map[t.category] || 0) + 1
    }
    return map
  }, [tools])

  const filteredTools = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return tools.filter((tool) => {
      if (categoryFilter !== 'all' && tool.category !== categoryFilter) return false
      if (statusFilter === 'active' && !tool.is_active) return false
      if (statusFilter === 'hidden' && tool.is_active) return false
      if (!q) return true
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        (tool.description ?? '').toLowerCase().includes(q)
      )
    })
  }, [tools, searchTerm, categoryFilter, statusFilter])

  const hasActiveFilters =
    searchTerm.trim() !== '' || categoryFilter !== 'all' || statusFilter !== 'all'

  if (loading && tools.length === 0) {
    return <PageSkeleton variant="grid" />
  }

  if (error) {
    return (
      <div className="space-y-5">
        <PageHeader title="Tech Stack" description="Languages, frameworks, databases, and developer tools" />
        <EmptyState
          icon={<AlertCircle className="h-4 w-4 text-status-danger" />}
          title="Could not load tools"
          description={error}
        />
      </div>
    )
  }

  const handleAdd = () => {
    setEditingTool(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (tool: Tool) => {
    setEditingTool(tool)
    setIsDialogOpen(true)
  }

  const closeDialog = () => {
    setIsDialogOpen(false)
    setEditingTool(null)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteTool(id)
      toast({ title: 'Tool deleted' })
    } catch {
      toast({ title: 'Delete failed', description: 'Could not delete tool.', variant: 'destructive' })
    }
  }

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await toggleToolActive(id, isActive)
      toast({ title: isActive ? 'Tool visible' : 'Tool hidden' })
    } catch {
      toast({ title: 'Update failed', description: 'Could not update tool status.', variant: 'destructive' })
    }
  }

  const handleFormSubmit = async (data: ToolFormData) => {
    setFormLoading(true)
    try {
      if (editingTool) {
        await updateTool({ id: editingTool.id, ...data })
        toast({ title: 'Tool updated' })
      } else {
        await createTool(data)
        toast({ title: 'Tool added' })
      }
      closeDialog()
    } catch {
      toast({
        title: 'Save failed',
        description: `Could not ${editingTool ? 'update' : 'create'} tool.`,
        variant: 'destructive',
      })
    } finally {
      setFormLoading(false)
    }
  }

  const activeCount = tools.filter((t) => t.is_active).length
  const hiddenCount = tools.length - activeCount
  const effectiveGrouped = grouped && categoryFilter === 'all'

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tech Stack"
        description="Technology icons and visibility for the portfolio tools showcase"
        meta={
          <StatusBadge
            tone="neutral"
            label={`${activeCount} visible · ${hiddenCount} hidden`}
          />
        }
        actions={
          <Button size="sm" onClick={handleAdd}>
            <Plus className="h-3.5 w-3.5" />
            Add tool
          </Button>
        }
      />

      <FilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search tools…"
        rightSlot={
          <div className="flex items-center gap-3">
            <span className="hidden tabular-nums sm:inline">
              {filteredTools.length} of {tools.length}
            </span>
            <div
              role="group"
              aria-label="Grouping mode"
              className="inline-flex rounded-md border border-border bg-surface-inset p-0.5"
            >
              <button
                type="button"
                onClick={() => setGrouped(true)}
                aria-label="Group by category"
                title="Group by category"
                className={cn(
                  'rounded-[4px] p-1.5 transition-colors',
                  grouped
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Layers className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setGrouped(false)}
                aria-label="Flat grid"
                title="Flat grid"
                className={cn(
                  'rounded-[4px] p-1.5 transition-colors',
                  !grouped
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        }
      >
        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as 'all' | 'active' | 'hidden')}
        >
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Visible</TabsTrigger>
            <TabsTrigger value="hidden">Hidden</TabsTrigger>
          </TabsList>
        </Tabs>
      </FilterBar>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((cat) => {
          const count = categoryCounts[cat.value] ?? 0
          if (cat.value !== 'all' && count === 0) return null
          const active = categoryFilter === cat.value
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoryFilter(cat.value)}
              className={cn(
                'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors',
                active
                  ? 'border-primary/35 bg-primary/15 text-primary'
                  : 'border-transparent text-muted-foreground hover:bg-surface-hover hover:text-foreground'
              )}
            >
              <span>{cat.label}</span>
              <span className="tabular-nums text-[11px] text-muted-foreground">{count}</span>
            </button>
          )
        })}
      </div>

      <ToolList
        tools={filteredTools}
        grouped={effectiveGrouped}
        hasActiveFilters={hasActiveFilters}
        onAdd={handleAdd}
        onClearFilters={() => {
          setSearchTerm('')
          setCategoryFilter('all')
          setStatusFilter('all')
        }}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleActive={handleToggleActive}
      />

      <Dialog open={isDialogOpen} onOpenChange={(open) => (open ? setIsDialogOpen(true) : closeDialog())}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTool ? `Edit “${editingTool.name}”` : 'Add Tool'}</DialogTitle>
            <DialogDescription>
              {editingTool
                ? 'Update tool details, category, or icon.'
                : 'Add a technology or tool icon to your portfolio stack.'}
            </DialogDescription>
          </DialogHeader>
          <ToolForm
            tool={editingTool || undefined}
            onSubmit={handleFormSubmit}
            onCancel={closeDialog}
            isLoading={formLoading}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
