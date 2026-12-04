import React, { useState, useEffect } from 'react'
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
import { Switch } from '@/components/ui/switch'
import { FileUpload } from '@/components/ui/FileUpload'
import { Tool, ToolFormData } from '@/lib/types/tools.types'

interface ToolFormProps {
  tool?: Tool
  onSubmit: (data: ToolFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const initialFormData: ToolFormData = {
  name: '',
  icon_url: '',
  category: 'tools',
  description: '',
  is_active: true,
}

export function ToolForm({ tool, onSubmit, onCancel, isLoading = false }: ToolFormProps) {
  const [formData, setFormData] = useState<ToolFormData>(initialFormData)
  const [errors, setErrors] = useState<Partial<Record<keyof ToolFormData, string>>>({})

  useEffect(() => {
    if (tool) {
      setFormData({
        name: tool.name,
        icon_url: tool.icon_url,
        category: tool.category,
        description: tool.description || '',
        is_active: tool.is_active,
      })
    } else {
      setFormData(initialFormData)
    }
    setErrors({})
  }, [tool])

  const handleChange = <K extends keyof ToolFormData>(field: K, value: ToolFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: Partial<Record<keyof ToolFormData, string>> = {}
    if (!formData.name.trim()) nextErrors.name = 'Tool name is required.'
    if (!formData.icon_url.trim()) nextErrors.icon_url = 'Upload an icon or provide an icon URL.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    await onSubmit({
      ...formData,
      name: formData.name.trim(),
      icon_url: formData.icon_url.trim(),
      description: formData.description?.trim() || '',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="tool-name" className="text-xs font-medium text-foreground">
            Tool Name *
          </Label>
          <Input
            id="tool-name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g. TypeScript"
          />
          {errors.name && <p className="text-xs text-status-danger">{errors.name}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tool-category" className="text-xs font-medium text-foreground">
            Category
          </Label>
          <Select value={formData.category} onValueChange={(value) => handleChange('category', value)}>
            <SelectTrigger id="tool-category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="languages">Languages</SelectItem>
              <SelectItem value="frameworks">Frameworks</SelectItem>
              <SelectItem value="tools">Tools</SelectItem>
              <SelectItem value="databases">Databases</SelectItem>
              <SelectItem value="cloud">Cloud</SelectItem>
              <SelectItem value="ai">AI</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <FileUpload
          label="Icon *"
          folder="tools"
          previewMode="contain"
          allowUrlInput
          currentImage={formData.icon_url}
          onUpload={(url) => handleChange('icon_url', url)}
          onRemove={() => handleChange('icon_url', '')}
          hint="Upload a PNG/SVG or switch to URL to paste a Devicon link."
        />
        {errors.icon_url && <p className="text-xs text-status-danger">{errors.icon_url}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tool-desc" className="text-xs font-medium text-foreground">
          Description <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Textarea
          id="tool-desc"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Short note about how you use this tool"
          rows={2}
        />
      </div>

      <div className="flex items-center justify-between rounded-md border border-border bg-surface-inset px-3.5 py-2.5">
        <div>
          <Label htmlFor="tool-active" className="cursor-pointer text-xs font-medium text-foreground">
            Show in portfolio stack
          </Label>
          <p className="text-[11px] text-muted-foreground">
            Hidden tools stay saved here without appearing on the public site.
          </p>
        </div>
        <Switch
          id="tool-active"
          checked={formData.is_active}
          onCheckedChange={(checked) => handleChange('is_active', checked)}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving…' : tool ? 'Save changes' : 'Add tool'}
        </Button>
      </div>
    </form>
  )
}
