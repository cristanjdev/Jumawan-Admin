import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FileUpload } from '@/components/ui/FileUpload'
import { Education, EducationAchievement } from '@/lib/types'
import { Plus, X } from 'lucide-react'
import {
  FormActionsFooter,
  FormSection,
  StatusBadge,
  TagInput,
} from '@/components/admin/shared'

type FormData = Omit<Education, 'id' | 'created_at' | 'updated_at'>

const EMPTY: FormData = {
  degree: '',
  level: '',
  school: '',
  location: '',
  period: '',
  gpa: '',
  status: 'Graduated',
  honors: '',
  description: '',
  coursework: [],
  achievements: [],
  image_url: '',
  order_index: 0,
}

interface EducationFormProps {
  education?: Education | null
  nextOrder: number
  onSubmit: (data: FormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export const EducationForm = ({
  education,
  nextOrder,
  onSubmit,
  onCancel,
  isLoading,
}: EducationFormProps) => {
  const [formData, setFormData] = useState<FormData>({ ...EMPTY, order_index: nextOrder })
  const [achTitle, setAchTitle] = useState('')
  const [achDetail, setAchDetail] = useState('')
  const [achGroup, setAchGroup] = useState<EducationAchievement['group']>('Recognition')

  useEffect(() => {
    if (education) {
      setFormData({
        degree: education.degree,
        level: education.level,
        school: education.school,
        location: education.location,
        period: education.period,
        gpa: education.gpa,
        status: education.status,
        honors: education.honors ?? '',
        description: education.description,
        coursework: education.coursework,
        achievements: education.achievements,
        image_url: education.image_url ?? '',
        order_index: education.order_index,
      })
    } else {
      setFormData({ ...EMPTY, order_index: nextOrder })
    }
  }, [education, nextOrder])

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setFormData((f) => ({ ...f, [key]: value }))

  const addAchievement = () => {
    const title = achTitle.trim()
    if (!title) return
    set('achievements', [
      ...formData.achievements,
      { title, detail: achDetail.trim() || undefined, group: achGroup },
    ])
    setAchTitle('')
    setAchDetail('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({
      ...formData,
      degree: formData.degree.trim(),
      school: formData.school.trim(),
      level: formData.level.trim(),
      period: formData.period.trim(),
      location: formData.location.trim(),
      status: formData.status.trim(),
      honors: formData.honors?.trim() || undefined,
      image_url: formData.image_url || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection title="Program & Institution">
        <div className="space-y-1.5">
          <Label htmlFor="edu-degree" className="text-xs font-medium text-foreground">
            Degree / Program *
          </Label>
          <Input
            id="edu-degree"
            required
            value={formData.degree}
            onChange={(e) => set('degree', e.target.value)}
            placeholder="e.g. Bachelor of Science in Information Technology"
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edu-school" className="text-xs font-medium text-foreground">
              School *
            </Label>
            <Input
              id="edu-school"
              required
              value={formData.school}
              onChange={(e) => set('school', e.target.value)}
              placeholder="University or school name"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-level" className="text-xs font-medium text-foreground">
              Level *
            </Label>
            <Input
              id="edu-level"
              required
              value={formData.level}
              onChange={(e) => set('level', e.target.value)}
              placeholder="e.g. Bachelor's degree"
            />
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edu-period" className="text-xs font-medium text-foreground">
              Years attended *
            </Label>
            <Input
              id="edu-period"
              required
              value={formData.period}
              onChange={(e) => set('period', e.target.value)}
              placeholder="e.g. 2022 – 2026"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-location" className="text-xs font-medium text-foreground">
              Location
            </Label>
            <Input
              id="edu-location"
              value={formData.location}
              onChange={(e) => set('location', e.target.value)}
              placeholder="City, Province"
            />
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="edu-status" className="text-xs font-medium text-foreground">
              Status
            </Label>
            <Input
              id="edu-status"
              value={formData.status}
              onChange={(e) => set('status', e.target.value)}
              placeholder="Graduated"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-honors" className="text-xs font-medium text-foreground">
              Honors
            </Label>
            <Input
              id="edu-honors"
              value={formData.honors ?? ''}
              onChange={(e) => set('honors', e.target.value)}
              placeholder="With Honors"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-gpa" className="text-xs font-medium text-foreground">
              GPA
            </Label>
            <Input
              id="edu-gpa"
              value={formData.gpa}
              onChange={(e) => set('gpa', e.target.value)}
              placeholder="Optional"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edu-order" className="text-xs font-medium text-foreground">
              Order
            </Label>
            <Input
              id="edu-order"
              type="number"
              value={formData.order_index}
              onChange={(e) => set('order_index', Number(e.target.value) || 0)}
            />
          </div>
        </div>
      </FormSection>

      <FormSection title="Summary & Photo">
        <div className="space-y-1.5">
          <Label htmlFor="edu-desc" className="text-xs font-medium text-foreground">
            Description
          </Label>
          <Textarea
            id="edu-desc"
            rows={3}
            value={formData.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Overview of what this degree or track focused on"
          />
        </div>

        <FileUpload
          label="Card photo"
          folder="education"
          previewMode="landscape"
          currentImage={formData.image_url}
          onUpload={(url) => set('image_url', url)}
          onRemove={() => set('image_url', '')}
        />
      </FormSection>

      <FormSection title="Key Coursework">
        <TagInput
          values={formData.coursework}
          onChange={(coursework) => set('coursework', coursework)}
          placeholder="Add a subject and press Enter"
        />
      </FormSection>

      <FormSection title="Recognition, Leadership & Activities">
        <div className="grid gap-2 sm:grid-cols-[1fr_7.5rem_11.5rem_auto]">
          <Input
            value={achTitle}
            onChange={(e) => setAchTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addAchievement()
              }
            }}
            placeholder="Title (e.g. Dean's Lister)"
          />
          <Input
            value={achDetail}
            onChange={(e) => setAchDetail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addAchievement()
              }
            }}
            placeholder="Year / span"
          />
          <Select
            value={achGroup}
            onValueChange={(v) => setAchGroup(v as EducationAchievement['group'])}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Recognition">Recognition</SelectItem>
              <SelectItem value="Leadership & activities">Leadership &amp; activities</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addAchievement}
            className="h-9 px-3"
            aria-label="Add recognition or activity"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        {formData.achievements.length > 0 && (
          <ul className="divide-y divide-border overflow-hidden rounded-md border border-border bg-surface-inset">
            {formData.achievements.map((a, i) => (
              <li
                key={`${a.title}-${i}`}
                className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
              >
                <div className="min-w-0 flex flex-wrap items-center gap-2">
                  <span className="font-medium text-foreground">{a.title}</span>
                  {a.detail && (
                    <span className="font-mono text-[11px] text-muted-foreground">{a.detail}</span>
                  )}
                  <StatusBadge
                    tone={a.group === 'Recognition' ? 'featured' : 'neutral'}
                    label={a.group}
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${a.title}`}
                  onClick={() =>
                    set(
                      'achievements',
                      formData.achievements.filter((_, j) => j !== i)
                    )
                  }
                  className="shrink-0 rounded p-1 text-muted-foreground hover:bg-status-danger/10 hover:text-status-danger"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </FormSection>

      <FormActionsFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving…' : education ? 'Save changes' : 'Create education'}
        </Button>
      </FormActionsFooter>
    </form>
  )
}
