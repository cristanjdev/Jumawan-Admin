import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus } from 'lucide-react'
import { SkillCategoryList } from '@/components/admin/Skills/SkillCategoryList'
import { SkillCategoryForm } from '@/components/admin/Skills/SkillCategoryForm'
import { useSkillCategories } from '@/hooks/useSkillCategories'
import { useProjects } from '@/hooks/useProjects'
import { SkillCategory } from '@/lib/types/skill.types'
import { useToast } from '@/hooks/use-toast'
import {
  PageHeader,
  FilterBar,
  EditorDrawer,
  PageSkeleton,
  StatusBadge,
} from '@/components/admin/shared'

export function SkillsPage() {
  const {
    categories,
    loading,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleActive,
    reorderCategories,
  } = useSkillCategories()

  const { data: projectsData } = useProjects(1, 200)
  const projectTitles = useMemo(
    () => (projectsData?.data ?? []).map((p) => p.title),
    [projectsData?.data]
  )
  const knownProjectTitles = useMemo(() => new Set(projectTitles), [projectTitles])

  const [searchTerm, setSearchTerm] = useState('')
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<SkillCategory | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const { toast } = useToast()

  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return categories.filter((cat) => {
      if (visibilityFilter === 'visible' && !cat.is_active) return false
      if (visibilityFilter === 'hidden' && cat.is_active) return false
      if (!q) return true
      return (
        cat.title.toLowerCase().includes(q) ||
        (cat.description ?? '').toLowerCase().includes(q) ||
        (cat.skills ?? []).some((s) => s.toLowerCase().includes(q)) ||
        (cat.examples ?? []).some((e) => e.toLowerCase().includes(q))
      )
    })
  }, [categories, searchTerm, visibilityFilter])

  const hasActiveFilters = searchTerm.trim() !== '' || visibilityFilter !== 'all'

  const openAdd = () => {
    setEditing(null)
    setDrawerOpen(true)
  }

  const openEdit = (cat: SkillCategory) => {
    setEditing(cat)
    setDrawerOpen(true)
  }

  const closeDrawer = () => {
    setDrawerOpen(false)
    setEditing(null)
  }

  const handleFormSubmit = async (data: {
    title: string
    icon_slug: string
    color_slug: string
    skills: string[]
    description: string
    examples: string[]
  }) => {
    setFormLoading(true)
    try {
      if (editing) {
        await updateCategory({ id: editing.id, ...data })
        toast({ title: 'Skill category updated' })
      } else {
        await createCategory({
          ...data,
          order_index: categories.length,
        })
        toast({ title: 'Skill category added' })
      }
      closeDrawer()
    } catch {
      toast({
        title: 'Save failed',
        description: `Could not ${editing ? 'update' : 'add'} skill category.`,
        variant: 'destructive',
      })
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id)
      toast({ title: 'Skill category deleted' })
    } catch {
      toast({ title: 'Delete failed', description: 'Could not remove category.', variant: 'destructive' })
    }
  }

  const handleToggle = async (id: string, isActive: boolean) => {
    try {
      await toggleActive(id, isActive)
      toast({ title: isActive ? 'Category visible' : 'Category hidden' })
    } catch {
      toast({ title: 'Update failed', description: 'Could not update visibility.', variant: 'destructive' })
    }
  }

  const handleReorder = async (items: { id: string; order_index: number }[]) => {
    try {
      await reorderCategories(items)
      toast({ title: 'Category order saved' })
    } catch {
      toast({ title: 'Reorder failed', description: 'Could not save new order.', variant: 'destructive' })
    }
  }

  if (loading && categories.length === 0) {
    return <PageSkeleton variant="list" rows={4} />
  }

  const visibleCount = categories.filter((c) => c.is_active).length
  const hiddenCount = categories.length - visibleCount

  return (
    <div className="space-y-5">
      <PageHeader
        title="Skills"
        description="Capability categories, plain-language summaries, and linked project examples"
        meta={
          categories.length > 0 ? (
            <StatusBadge
              tone="neutral"
              label={`${visibleCount} visible · ${categories.length} total`}
            />
          ) : undefined
        }
        actions={
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5" />
            Add category
          </Button>
        }
      />

      {categories.length > 0 && (
        <FilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search category, skill, or project…"
          rightSlot={
            <span className="tabular-nums">
              {filteredCategories.length} of {categories.length} categories
            </span>
          }
        >
          <Tabs
            value={visibilityFilter}
            onValueChange={(v) => setVisibilityFilter(v as 'all' | 'visible' | 'hidden')}
          >
            <TabsList>
              <TabsTrigger value="all">
                All <span className="tabular-nums text-muted-foreground">({categories.length})</span>
              </TabsTrigger>
              <TabsTrigger value="visible">
                Visible <span className="tabular-nums text-muted-foreground">({visibleCount})</span>
              </TabsTrigger>
              <TabsTrigger value="hidden">
                Hidden <span className="tabular-nums text-muted-foreground">({hiddenCount})</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </FilterBar>
      )}

      <SkillCategoryList
        categories={filteredCategories}
        knownProjectTitles={knownProjectTitles}
        hasActiveFilters={hasActiveFilters}
        canReorder={!hasActiveFilters}
        onAdd={openAdd}
        onClearFilters={() => {
          setSearchTerm('')
          setVisibilityFilter('all')
        }}
        onEdit={openEdit}
        onDelete={handleDelete}
        onToggleActive={handleToggle}
        onReorder={handleReorder}
      />

      <EditorDrawer
        open={drawerOpen}
        onOpenChange={(open) => (open ? setDrawerOpen(true) : closeDrawer())}
        title={editing ? `Edit “${editing.title}”` : 'Add Skill Category'}
        description={
          editing
            ? 'Update category presentation, skills, and project links.'
            : 'Create a new capability group for the Skills section.'
        }
        size="md"
      >
        <SkillCategoryForm
          category={editing}
          projectTitles={projectTitles}
          onSubmit={handleFormSubmit}
          onCancel={closeDrawer}
          isLoading={formLoading}
        />
      </EditorDrawer>
    </div>
  )
}
