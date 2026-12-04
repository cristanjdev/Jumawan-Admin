import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { SkillCategory, SKILL_ICON_OPTIONS, SKILL_COLOR_OPTIONS } from '@/lib/types/skill.types'
import { FormActionsFooter, FormSection, TagInput } from '@/components/admin/shared'
import { getSkillColorSwatch, getSkillIcon } from './skillVisuals'
import { cn } from '@/lib/utils'

interface SkillCategoryFormProps {
  readonly category?: SkillCategory | null
  readonly projectTitles: string[]
  readonly onSubmit: (data: {
    title: string
    icon_slug: string
    color_slug: string
    skills: string[]
    description: string
    examples: string[]
  }) => Promise<void>
  readonly onCancel: () => void
  readonly isLoading: boolean
}

export function SkillCategoryForm({
  category,
  projectTitles,
  onSubmit,
  onCancel,
  isLoading,
}: SkillCategoryFormProps) {
  const [title, setTitle] = useState(category?.title ?? '')
  const [iconSlug, setIconSlug] = useState(category?.icon_slug ?? 'code')
  const [colorSlug, setColorSlug] = useState(category?.color_slug ?? 'cyan')
  const [skills, setSkills] = useState<string[]>(category?.skills ?? [])
  const [description, setDescription] = useState(category?.description ?? '')
  const [examples, setExamples] = useState<string[]>(category?.examples ?? [])

  useEffect(() => {
    if (category) {
      setTitle(category.title)
      setIconSlug(category.icon_slug)
      setColorSlug(category.color_slug)
      setSkills(category.skills ?? [])
      setDescription(category.description ?? '')
      setExamples(category.examples ?? [])
    } else {
      setTitle('')
      setIconSlug('code')
      setColorSlug('cyan')
      setSkills([])
      setDescription('')
      setExamples([])
    }
  }, [category])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    await onSubmit({
      title: title.trim(),
      icon_slug: iconSlug,
      color_slug: colorSlug,
      skills,
      description: description.trim(),
      examples,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection title="Category Identity">
        <div className="space-y-1.5">
          <Label htmlFor="skill-title" className="text-xs font-medium text-foreground">
            Category title *
          </Label>
          <Input
            id="skill-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Web Applications, Cloud & Backend"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="skill-description" className="text-xs font-medium text-foreground">
            Plain-language description
          </Label>
          <Textarea
            id="skill-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Shown beneath the category heading on the portfolio"
            rows={3}
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="skill-icon" className="text-xs font-medium text-foreground">
              Icon
            </Label>
            <Select value={iconSlug} onValueChange={setIconSlug}>
              <SelectTrigger id="skill-icon">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SKILL_ICON_OPTIONS.map((opt) => {
                  const Icon = getSkillIcon(opt.value)
                  return (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="inline-flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{opt.label}</span>
                      </span>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="skill-color" className="text-xs font-medium text-foreground">
              Portfolio Accent
            </Label>
            <Select value={colorSlug} onValueChange={setColorSlug}>
              <SelectTrigger id="skill-color">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SKILL_COLOR_OPTIONS.map((opt) => {
                  const swatch = getSkillColorSwatch(opt.value)
                  return (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="inline-flex items-center gap-2">
                        <span className={cn('h-2.5 w-2.5 rounded-full', swatch.dot)} />
                        <span>{opt.label}</span>
                      </span>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
      </FormSection>

      <FormSection title="Skills">
        <TagInput
          values={skills}
          onChange={setSkills}
          placeholder="e.g. React, TypeScript, Tailwind (Enter or comma to add)"
          allowCommaSplit
        />
      </FormSection>

      <FormSection
        title="Linked Project Examples"
        description="Must match an exact title from Projects to open that project on click."
      >
        <TagInput
          values={examples}
          onChange={setExamples}
          suggestions={projectTitles}
          placeholder="Pick or type a project title…"
          getItemWarning={(val) =>
            projectTitles.length > 0 && !projectTitles.includes(val)
              ? 'No project has this exact title, so it will not link on the portfolio.'
              : undefined
          }
        />
      </FormSection>

      <FormActionsFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || !title.trim()}>
          {isLoading ? 'Saving…' : category ? 'Save changes' : 'Add category'}
        </Button>
      </FormActionsFooter>
    </form>
  )
}
