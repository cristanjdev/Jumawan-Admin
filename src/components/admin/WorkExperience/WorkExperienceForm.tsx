import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FileUpload } from '@/components/ui/FileUpload'
import { WorkExperience, WorkExperienceFormData } from '@/lib/types'
import {
  BulletListEditor,
  FormActionsFooter,
  FormSection,
  TagInput,
} from '@/components/admin/shared'

interface WorkExperienceFormProps {
  experience?: WorkExperience | null
  nextOrderIndex?: number
  onSubmit: (data: Omit<WorkExperience, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const createEmpty = (orderIndex: number): WorkExperienceFormData => ({
  company: '',
  position: '',
  type: 'Full-time',
  location: '',
  start_date: '',
  end_date: '',
  current: false,
  duration: '',
  achievements: [],
  responsibilities: [],
  technologies: [],
  team_size: '',
  company_size: '',
  image_url: '',
  order_index: orderIndex,
})

export const WorkExperienceForm = ({
  experience,
  nextOrderIndex = 0,
  onSubmit,
  onCancel,
  isLoading,
}: WorkExperienceFormProps) => {
  const [formData, setFormData] = useState<WorkExperienceFormData>(() =>
    createEmpty(nextOrderIndex)
  )

  useEffect(() => {
    if (experience) {
      setFormData({
        company: experience.company,
        position: experience.position,
        type: experience.type,
        location: experience.location,
        start_date: experience.start_date,
        end_date: experience.end_date || '',
        current: experience.current,
        duration: experience.duration || '',
        achievements: experience.achievements,
        responsibilities: experience.responsibilities,
        technologies: experience.technologies,
        team_size: experience.team_size || '',
        company_size: experience.company_size || '',
        image_url: experience.image_url || '',
        order_index: experience.order_index,
      })
    } else {
      setFormData(createEmpty(nextOrderIndex))
    }
  }, [experience, nextOrderIndex])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({
      ...formData,
      company: formData.company.trim(),
      position: formData.position.trim(),
      location: formData.location.trim(),
      end_date: formData.current ? undefined : formData.end_date || undefined,
      duration: formData.duration?.trim() || undefined,
      team_size: formData.team_size?.trim() || undefined,
      company_size: formData.company_size?.trim() || undefined,
      image_url: formData.image_url || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection title="Role & Timeline">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="exp-position" className="text-xs font-medium text-foreground">
              Position *
            </Label>
            <Input
              id="exp-position"
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              placeholder="e.g. Full-Stack Developer Intern"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-company" className="text-xs font-medium text-foreground">
              Company *
            </Label>
            <Input
              id="exp-company"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              placeholder="Company or client name"
              required
            />
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="exp-type" className="text-xs font-medium text-foreground">
              Type *
            </Label>
            <Select
              value={formData.type}
              onValueChange={(value: WorkExperience['type']) =>
                setFormData({ ...formData, type: value })
              }
            >
              <SelectTrigger id="exp-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Full-time">Full-time</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
                <SelectItem value="Freelance">Freelance</SelectItem>
                <SelectItem value="Internship">Internship</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-location" className="text-xs font-medium text-foreground">
              Location *
            </Label>
            <Input
              id="exp-location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="City, Country"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-order" className="text-xs font-medium text-foreground">
              Display Order
            </Label>
            <Input
              id="exp-order"
              type="number"
              value={formData.order_index}
              onChange={(e) =>
                setFormData({ ...formData, order_index: parseInt(e.target.value, 10) || 0 })
              }
            />
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="exp-start" className="text-xs font-medium text-foreground">
              Start Date *
            </Label>
            <Input
              id="exp-start"
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-end" className="text-xs font-medium text-foreground">
              End Date
            </Label>
            <Input
              id="exp-end"
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              disabled={formData.current}
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-md border border-border bg-surface-inset px-3.5 py-2.5">
          <div>
            <Label htmlFor="exp-current" className="cursor-pointer text-xs font-medium text-foreground">
              Current role
            </Label>
            <p className="text-[11px] text-muted-foreground">
              Displays “Present” as the end date on your experience card.
            </p>
          </div>
          <Switch
            id="exp-current"
            checked={formData.current}
            onCheckedChange={(checked) =>
              setFormData({
                ...formData,
                current: checked,
                end_date: checked ? '' : formData.end_date,
              })
            }
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="exp-duration" className="text-xs font-medium text-foreground">
              Duration label
            </Label>
            <Input
              id="exp-duration"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              placeholder="e.g. 6 months"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-team" className="text-xs font-medium text-foreground">
              Team Size
            </Label>
            <Input
              id="exp-team"
              value={formData.team_size}
              onChange={(e) => setFormData({ ...formData, team_size: e.target.value })}
              placeholder="e.g. 4 engineers"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="exp-company-size" className="text-xs font-medium text-foreground">
              Company Size
            </Label>
            <Input
              id="exp-company-size"
              value={formData.company_size}
              onChange={(e) => setFormData({ ...formData, company_size: e.target.value })}
              placeholder="e.g. Startup"
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Card Photo"
        description="Optional background/side photo displayed on the experience card."
      >
        <FileUpload
          folder="experience"
          previewMode="landscape"
          currentImage={formData.image_url}
          onUpload={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
          onRemove={() => setFormData((prev) => ({ ...prev, image_url: '' }))}
        />
      </FormSection>

      <FormSection title="Impact & Scope">
        <BulletListEditor
          label="Key Achievements"
          items={formData.achievements}
          onChange={(achievements) => setFormData({ ...formData, achievements })}
          placeholder="Add a measurable outcome or milestone…"
        />

        <BulletListEditor
          label="Core Responsibilities"
          items={formData.responsibilities}
          onChange={(responsibilities) => setFormData({ ...formData, responsibilities })}
          placeholder="Add a key responsibility…"
        />
      </FormSection>

      <FormSection title="Technologies">
        <TagInput
          values={formData.technologies}
          onChange={(technologies) => setFormData({ ...formData, technologies })}
          placeholder="e.g. React, Node.js, PostgreSQL (Enter or comma to add)"
          allowCommaSplit
        />
      </FormSection>

      <FormActionsFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving…' : experience ? 'Save changes' : 'Create experience'}
        </Button>
      </FormActionsFooter>
    </form>
  )
}
