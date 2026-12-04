import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { WorkExperienceForm } from '@/components/admin/WorkExperience/WorkExperienceForm'
import { WorkExperienceList } from '@/components/admin/WorkExperience/WorkExperienceList'
import {
  useWorkExperiences,
  useCreateWorkExperience,
  useUpdateWorkExperience,
  useDeleteWorkExperience,
} from '@/hooks/useWorkExperience'
import { useToast } from '@/hooks/use-toast'
import { WorkExperience } from '@/lib/types'
import { PageHeader, EditorDrawer, PageSkeleton, StatusBadge } from '@/components/admin/shared'

export const WorkExperiencePage = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingExperience, setEditingExperience] = useState<WorkExperience | null>(null)

  const { data: experiencesData, isLoading } = useWorkExperiences(1, 50)
  const createExperience = useCreateWorkExperience()
  const updateExperience = useUpdateWorkExperience()
  const deleteExperience = useDeleteWorkExperience()
  const { toast } = useToast()

  const experiences = useMemo(
    () => [...(experiencesData?.data || [])].sort((a, b) => a.order_index - b.order_index),
    [experiencesData?.data]
  )

  const nextOrderIndex =
    experiences.length > 0 ? Math.max(...experiences.map((e) => e.order_index)) + 1 : 0

  const openCreate = () => {
    setEditingExperience(null)
    setIsDrawerOpen(true)
  }

  const openEdit = (experience: WorkExperience) => {
    setEditingExperience(experience)
    setIsDrawerOpen(true)
  }

  const closeDrawer = () => {
    setIsDrawerOpen(false)
    setEditingExperience(null)
  }

  const handleSubmit = async (data: Omit<WorkExperience, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (editingExperience) {
        await updateExperience.mutateAsync({ id: editingExperience.id, ...data })
        toast({ title: 'Experience updated' })
      } else {
        await createExperience.mutateAsync(data)
        toast({ title: 'Experience added' })
      }
      closeDrawer()
    } catch {
      toast({
        title: 'Save failed',
        description: 'Could not save the work experience entry.',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteExperience.mutateAsync(id)
      toast({ title: 'Experience deleted' })
    } catch {
      toast({
        title: 'Delete failed',
        description: 'Could not delete the work experience entry.',
        variant: 'destructive',
      })
    }
  }

  if (isLoading && experiences.length === 0) {
    return <PageSkeleton variant="list" rows={3} />
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Work Experience"
        description="Roles, internships, freelance work, achievements, and card photography"
        meta={<StatusBadge tone="neutral" label={`${experiences.length} entries`} />}
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add experience
          </Button>
        }
      />

      <WorkExperienceList
        experiences={experiences}
        onAdd={openCreate}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <EditorDrawer
        open={isDrawerOpen}
        onOpenChange={(open) => (open ? setIsDrawerOpen(true) : closeDrawer())}
        title={
          editingExperience
            ? `Edit “${editingExperience.position}”`
            : 'Add Work Experience'
        }
        description={
          editingExperience
            ? `Update role details at ${editingExperience.company}.`
            : 'Add a new work experience entry to your portfolio.'
        }
      >
        <WorkExperienceForm
          experience={editingExperience}
          nextOrderIndex={nextOrderIndex}
          onSubmit={handleSubmit}
          onCancel={closeDrawer}
          isLoading={createExperience.isPending || updateExperience.isPending}
        />
      </EditorDrawer>
    </div>
  )
}
