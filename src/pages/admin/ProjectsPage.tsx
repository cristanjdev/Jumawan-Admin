import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Plus, ChevronLeft, ChevronRight, Star, LayoutList, LayoutGrid } from 'lucide-react'
import { ProjectForm } from '@/components/admin/Projects/ProjectForm'
import { ProjectList } from '@/components/admin/Projects/ProjectList'
import { useProjects, useCreateProject, useUpdateProject, useDeleteProject } from '@/hooks/useProjects'
import { useToast } from '@/hooks/use-toast'
import { Project } from '@/lib/types'
import { calculatePagination, cn } from '@/lib/utils'
import { PageHeader, FilterBar, EditorDrawer, PageSkeleton, StatusBadge } from '@/components/admin/shared'

const ITEMS_PER_PAGE = 10

export const ProjectsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  const { data: projectsData, isLoading } = useProjects(1, 200)
  const createProject = useCreateProject()
  const updateProject = useUpdateProject()
  const deleteProject = useDeleteProject()
  const { toast } = useToast()

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingProject(null)
      setIsDrawerOpen(true)
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const allProjects = useMemo(
    () => [...(projectsData?.data || [])].sort((a, b) => a.order_index - b.order_index),
    [projectsData?.data]
  )

  const categories = useMemo(
    () => [...new Set(allProjects.map((p) => p.category).filter((c): c is string => !!c))].sort(),
    [allProjects]
  )

  const filteredProjects = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return allProjects.filter((project) => {
      if (featuredOnly && !project.featured) return false
      if (selectedCategory !== 'all' && (project.category || '') !== selectedCategory) return false
      if (!q) return true
      return (
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        (project.category ?? '').toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [allProjects, searchTerm, selectedCategory, featuredOnly])

  const hasActiveFilters = searchTerm.trim() !== '' || selectedCategory !== 'all' || featuredOnly
  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedProjects = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredProjects.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredProjects, safePage])

  const featuredCount = allProjects.filter((p) => p.featured).length
  const nextOrderIndex =
    allProjects.length > 0 ? Math.max(...allProjects.map((p) => p.order_index)) + 1 : 0

  const handleOpenCreate = () => {
    setEditingProject(null)
    setIsDrawerOpen(true)
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setIsDrawerOpen(true)
  }

  const handleClose = () => {
    setIsDrawerOpen(false)
    setEditingProject(null)
  }

  const handleSubmit = async (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (editingProject) {
        await updateProject.mutateAsync({ id: editingProject.id, ...data })
        toast({ title: 'Project updated' })
      } else {
        await createProject.mutateAsync(data)
        toast({ title: 'Project created' })
      }
      handleClose()
    } catch {
      toast({
        title: 'Save failed',
        description: 'Could not save the project. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteProject.mutateAsync(id)
      toast({ title: 'Project deleted' })
    } catch {
      toast({
        title: 'Delete failed',
        description: 'Could not delete the project.',
        variant: 'destructive',
      })
    }
  }

  const handleToggleFeatured = async (project: Project) => {
    try {
      await updateProject.mutateAsync({ id: project.id, featured: !project.featured })
      toast({
        title: !project.featured ? 'Marked as featured' : 'Removed from featured',
        description: project.title,
      })
    } catch {
      toast({
        title: 'Update failed',
        description: 'Could not update featured status.',
        variant: 'destructive',
      })
    }
  }

  const handleMove = async (pageIndex: number, delta: -1 | 1) => {
    const globalIndex = (safePage - 1) * ITEMS_PER_PAGE + pageIndex
    const targetIndex = globalIndex + delta
    if (targetIndex < 0 || targetIndex >= allProjects.length) return
    const current = allProjects[globalIndex]
    const neighbor = allProjects[targetIndex]

    const currentOrder = current.order_index
    const neighborOrder =
      neighbor.order_index === currentOrder ? currentOrder + delta : neighbor.order_index

    try {
      await Promise.all([
        updateProject.mutateAsync({ id: current.id, order_index: neighborOrder }),
        updateProject.mutateAsync({ id: neighbor.id, order_index: currentOrder }),
      ])
      toast({ title: 'Project order updated' })
    } catch {
      toast({ title: 'Reorder failed', variant: 'destructive' })
    }
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('all')
    setFeaturedOnly(false)
    setCurrentPage(1)
  }

  if (isLoading && allProjects.length === 0) {
    return <PageSkeleton variant="list" rows={5} />
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        description="Portfolio case studies, links, featured showcase flags, and display ordering"
        meta={
          <StatusBadge
            tone="neutral"
            label={`${allProjects.length} total · ${featuredCount} featured`}
          />
        }
        actions={
          <Button size="sm" onClick={handleOpenCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add project
          </Button>
        }
      />

      <FilterBar
        searchValue={searchTerm}
        onSearchChange={(v) => {
          setSearchTerm(v)
          setCurrentPage(1)
        }}
        searchPlaceholder="Search title, stack, description…"
        rightSlot={
          <div className="flex items-center gap-3">
            <span className="hidden tabular-nums sm:inline">
              {paginatedProjects.length} of {filteredProjects.length}
            </span>
            <div
              role="group"
              aria-label="View layout"
              className="inline-flex rounded-md border border-border bg-surface-inset p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                title="List view"
                className={cn(
                  'rounded-[4px] p-1.5 transition-colors',
                  viewMode === 'list'
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutList className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Gallery view"
                title="Gallery view"
                className={cn(
                  'rounded-[4px] p-1.5 transition-colors',
                  viewMode === 'grid'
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
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all')
              setCurrentPage(1)
            }}
            className={cn(
              'h-8 rounded-md border px-2.5 text-xs font-medium transition-colors',
              selectedCategory === 'all'
                ? 'border-primary/35 bg-primary/15 text-primary'
                : 'border-transparent text-muted-foreground hover:bg-surface-hover hover:text-foreground'
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat)
                setCurrentPage(1)
              }}
              className={cn(
                'h-8 rounded-md border px-2.5 text-xs font-medium transition-colors',
                selectedCategory === cat
                  ? 'border-primary/35 bg-primary/15 text-primary'
                  : 'border-transparent text-muted-foreground hover:bg-surface-hover hover:text-foreground'
              )}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setFeaturedOnly((prev) => !prev)
              setCurrentPage(1)
            }}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors',
              featuredOnly
                ? 'border-status-warning/35 bg-status-warning/10 text-status-warning'
                : 'border-border bg-transparent text-muted-foreground hover:bg-surface-hover hover:text-foreground'
            )}
          >
            <Star className={cn('h-3 w-3', featuredOnly && 'fill-current')} />
            Featured
          </button>
        </div>
      </FilterBar>

      <ProjectList
        projects={paginatedProjects}
        viewMode={viewMode}
        hasActiveFilters={hasActiveFilters}
        canReorder={!hasActiveFilters}
        onAdd={handleOpenCreate}
        onClearFilters={clearFilters}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleFeatured={handleToggleFeatured}
        onMove={handleMove}
      />

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs tabular-nums text-muted-foreground">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(safePage - 1)}
              disabled={safePage === 1}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>
            {calculatePagination(safePage, totalPages).map((page) => (
              <Button
                key={page}
                variant={page === safePage ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setCurrentPage(page)}
                className="w-8 px-0 tabular-nums"
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(safePage + 1)}
              disabled={safePage === totalPages}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      <EditorDrawer
        open={isDrawerOpen}
        onOpenChange={(open) => (open ? setIsDrawerOpen(true) : handleClose())}
        title={editingProject ? `Edit “${editingProject.title}”` : 'Add Project'}
        description={
          editingProject
            ? 'Update details, cover media, links, and tech stack.'
            : 'Create a new project entry for your portfolio.'
        }
      >
        <ProjectForm
          project={editingProject}
          nextOrderIndex={nextOrderIndex}
          onSubmit={handleSubmit}
          onCancel={handleClose}
          isLoading={createProject.isPending || updateProject.isPending}
        />
      </EditorDrawer>
    </div>
  )
}
