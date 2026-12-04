import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { FileUpload } from '@/components/ui/FileUpload'
import { Project, ProjectFormData } from '@/lib/types'
import { useProjectStore } from '@/stores/useProjectStore'
import { FormSection, FormActionsFooter, TagInput } from '@/components/admin/shared'

interface ProjectFormProps {
  project?: Project | null
  nextOrderIndex?: number
  onSubmit: (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const createEmpty = (orderIndex: number): ProjectFormData => ({
  title: '',
  description: '',
  about: '',
  category: '',
  year: new Date().getFullYear().toString(),
  image_url: '',
  live_url: '',
  github_url: '',
  technologies: [],
  featured: false,
  order_index: orderIndex,
})

export const ProjectForm = ({
  project,
  nextOrderIndex = 0,
  onSubmit,
  onCancel,
  isLoading,
}: ProjectFormProps) => {
  const [formData, setFormData] = useState<ProjectFormData>(() => createEmpty(nextOrderIndex))

  const projects = useProjectStore((state) => state.projects)
  const categories = useMemo(
    () => [...new Set(projects.map((p) => p.category).filter((c): c is string => !!c))].sort(),
    [projects]
  )

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title,
        description: project.description,
        about: project.about || '',
        category: project.category || '',
        year: project.year || '',
        image_url: project.image_url || '',
        live_url: project.live_url || '',
        github_url: project.github_url || '',
        technologies: project.technologies,
        featured: project.featured,
        order_index: project.order_index,
      })
    } else {
      setFormData(createEmpty(nextOrderIndex))
    }
  }, [project, nextOrderIndex])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      about: formData.about?.trim() || '',
      category: formData.category?.trim() || '',
      year: formData.year?.trim() || '',
      live_url: formData.live_url?.trim() || '',
      github_url: formData.github_url?.trim() || '',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection title="Basics">
        <div className="space-y-1.5">
          <Label htmlFor="project-title" className="text-xs font-medium text-foreground">
            Title *
          </Label>
          <Input
            id="project-title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. LDCU Clinic Management System"
            required
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="project-category" className="text-xs font-medium text-foreground">
              Category
            </Label>
            <Input
              id="project-category"
              list="project-categories"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g. Web App"
            />
            <datalist id="project-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="project-year" className="text-xs font-medium text-foreground">
              Year
            </Label>
            <Input
              id="project-year"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              placeholder="2026"
              inputMode="numeric"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="project-order" className="text-xs font-medium text-foreground">
              Display Order
            </Label>
            <Input
              id="project-order"
              type="number"
              value={formData.order_index}
              onChange={(e) =>
                setFormData({ ...formData, order_index: parseInt(e.target.value, 10) || 0 })
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-md border border-border bg-surface-inset px-3.5 py-2.5">
          <div>
            <Label htmlFor="project-featured" className="cursor-pointer text-xs font-medium text-foreground">
              Featured project
            </Label>
            <p className="text-[11px] text-muted-foreground">
              Highlights this project in the Featured Projects showcase on the homepage.
            </p>
          </div>
          <Switch
            id="project-featured"
            checked={formData.featured}
            onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
          />
        </div>
      </FormSection>

      <FormSection title="Copy">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="project-description" className="text-xs font-medium text-foreground">
              Short summary *
            </Label>
            <span className="tabular-nums text-[11px] text-muted-foreground">
              {formData.description.length} chars
            </span>
          </div>
          <Textarea
            id="project-description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="One or two sentences shown on the project card"
            required
            rows={3}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="project-about" className="text-xs font-medium text-foreground">
            Detailed overview
          </Label>
          <Textarea
            id="project-about"
            value={formData.about}
            onChange={(e) => setFormData({ ...formData, about: e.target.value })}
            placeholder="What the project solves, architecture highlights, and outcomes shown inside the project modal"
            rows={7}
          />
          <p className="text-[11px] text-muted-foreground">
            Leave a blank line between paragraphs.
          </p>
        </div>
      </FormSection>

      <FormSection title="Media & Links">
        <FileUpload
          label="Cover image"
          folder="projects"
          previewMode="landscape"
          currentImage={formData.image_url}
          onUpload={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
          onRemove={() => setFormData((prev) => ({ ...prev, image_url: '' }))}
        />

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="project-live" className="text-xs font-medium text-foreground">
              Live URL
            </Label>
            <Input
              id="project-live"
              type="url"
              value={formData.live_url}
              onChange={(e) => setFormData({ ...formData, live_url: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="project-github" className="text-xs font-medium text-foreground">
              GitHub URL
            </Label>
            <Input
              id="project-github"
              type="url"
              value={formData.github_url}
              onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
              placeholder="https://github.com/..."
            />
          </div>
        </div>
      </FormSection>

      <FormSection title="Tech Stack">
        <TagInput
          values={formData.technologies}
          onChange={(technologies) => setFormData({ ...formData, technologies })}
          placeholder="e.g. React, TypeScript, Convex (Enter or comma to add)"
          allowCommaSplit
        />
      </FormSection>

      <FormActionsFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving…' : project ? 'Save changes' : 'Create project'}
        </Button>
      </FormActionsFooter>
    </form>
  )
}
