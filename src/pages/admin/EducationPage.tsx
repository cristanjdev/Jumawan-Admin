import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { GraduationCap, Plus } from 'lucide-react'
import { EducationForm } from '@/components/admin/Education/EducationForm'
import { EducationList } from '@/components/admin/Education/EducationList'
import { useEducation } from '@/hooks/useEducation'
import { useToast } from '@/hooks/use-toast'
import { CreateEducationInput, Education } from '@/lib/types'
import {
  PageHeader,
  EditorDrawer,
  PageSkeleton,
  EmptyState,
  StatusBadge,
} from '@/components/admin/shared'

/** Built-in portfolio entries; "Import current entries" seeds them into Convex so they can be edited here */
const CURRENT_ENTRIES: CreateEducationInput[] = [
  {
    degree: 'Bachelor of Science in Information Technology',
    level: "Bachelor's degree",
    school: 'Liceo de Cagayan University',
    location: 'Cagayan de Oro, Misamis Oriental',
    period: '2022 – 2026',
    gpa: '',
    status: 'Graduated',
    honors: 'With Honors',
    description:
      'Four-year degree covering software development, database systems, web and mobile applications, and systems analysis. Graduated with honors and was recognized as an Outstanding Intern.',
    coursework: [
      'Software Development',
      'Database Management Systems',
      'Web Technologies',
      'Mobile Application Development',
      'System Analysis & Design',
      'Network Administration',
    ],
    achievements: [
      { title: 'Outstanding Intern', detail: '2026', group: 'Recognition' },
      { title: "Consistent Dean's Lister", detail: '8 semesters', group: 'Recognition' },
      { title: 'TOPCIT Exam – Level 3', detail: '2025', group: 'Recognition' },
      { title: 'TOPCIT Exam – Level 2', detail: '2024', group: 'Recognition' },
      { title: 'Vice President, Wizardry Society', detail: '2025 – 2026', group: 'Leadership & activities' },
      { title: 'President, Wizardry Society', detail: '2024 – 2025', group: 'Leadership & activities' },
      { title: 'Participant, Hack4Gov', detail: '2024', group: 'Leadership & activities' },
    ],
    order_index: 0,
  },
  {
    degree: 'Information Communication Technology (ICT) Strand',
    level: 'Senior high school',
    school: 'Liceo de Cagayan University',
    location: 'Cagayan de Oro, Misamis Oriental',
    period: '2020 – 2022',
    gpa: '',
    status: 'Graduated',
    description:
      'My first formal introduction to technology. The ICT track covered how computers and networks work, programming logic and the basics of code, building and styling web pages, and working with databases. It gave me the foundation for the BSIT degree that followed.',
    coursework: [
      'Computer Programming',
      'Programming Logic',
      'Web Development (HTML, CSS)',
      'Database Fundamentals',
      'Networking Basics',
      'Computer Systems Servicing',
      'Empowerment Technologies',
      'Digital Design',
      'Work Immersion',
    ],
    achievements: [],
    order_index: 1,
  },
]

export const EducationPage = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<Education | null>(null)
  const [saving, setSaving] = useState(false)
  const { education, isLoading, create, update, remove } = useEducation()
  const { toast } = useToast()

  const sortedEducation = useMemo(
    () => [...education].sort((a, b) => a.order_index - b.order_index),
    [education]
  )

  const fail = (description: string) =>
    toast({ title: 'Error', description, variant: 'destructive' })

  const close = () => {
    setIsDrawerOpen(false)
    setEditing(null)
  }

  const handleSubmit = async (data: CreateEducationInput) => {
    setSaving(true)
    try {
      if (editing) await update({ id: editing.id, ...data })
      else await create(data)
      toast({ title: editing ? 'Education updated' : 'Education added' })
      close()
    } catch {
      fail('Could not save the education entry.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await remove(id)
      toast({ title: 'Education deleted' })
    } catch {
      fail('Could not delete the education entry.')
    }
  }

  const importCurrent = async () => {
    setSaving(true)
    try {
      for (const entry of CURRENT_ENTRIES) await create(entry)
      toast({
        title: 'Entries imported',
        description: 'You can now edit your education records and attach photos.',
      })
    } catch {
      fail('Could not import the built-in entries.')
    } finally {
      setSaving(false)
    }
  }

  if (isLoading && education.length === 0) {
    return <PageSkeleton variant="list" rows={2} />
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Education"
        description="Degrees, coursework, honors, leadership activities, and campus photography"
        meta={
          sortedEducation.length > 0 ? (
            <StatusBadge tone="neutral" label={`${sortedEducation.length} entries`} />
          ) : undefined
        }
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null)
              setIsDrawerOpen(true)
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add education
          </Button>
        }
      />

      {sortedEducation.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-4 w-4" />}
          title="No education entries in Convex yet"
          description="The portfolio is currently using its built-in fallback entries. Import them into Convex to edit copy and upload card photos."
          action={
            <Button size="sm" onClick={importCurrent} disabled={saving}>
              {saving ? 'Importing…' : 'Import current entries'}
            </Button>
          }
        />
      ) : (
        <EducationList
          education={sortedEducation}
          onEdit={(e) => {
            setEditing(e)
            setIsDrawerOpen(true)
          }}
          onDelete={handleDelete}
        />
      )}

      <EditorDrawer
        open={isDrawerOpen}
        onOpenChange={(open) => (open ? setIsDrawerOpen(true) : close())}
        title={editing ? `Edit “${editing.degree}”` : 'Add Education'}
        description={
          editing
            ? 'Update program details, coursework, recognitions, and photo.'
            : 'Add a degree or academic track to your portfolio.'
        }
      >
        <EducationForm
          education={editing}
          nextOrder={sortedEducation.length}
          onSubmit={handleSubmit}
          onCancel={close}
          isLoading={saving}
        />
      </EditorDrawer>
    </div>
  )
}
