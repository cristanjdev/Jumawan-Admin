import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FileUpload } from '@/components/ui/FileUpload'
import { AboutSectionImage } from '@/lib/types/about.types'

interface AboutImageFormProps {
  image?: AboutSectionImage | null
  onSubmit: (data: { image_url: string; label: string }) => Promise<void>
  onCancel: () => void
  isLoading: boolean
}

export function AboutImageForm({ image, onSubmit, onCancel, isLoading }: AboutImageFormProps) {
  const [imageUrl, setImageUrl] = useState(image?.image_url ?? '')
  const [label, setLabel] = useState(image?.label ?? '')

  useEffect(() => {
    if (image) {
      setImageUrl(image.image_url)
      setLabel(image.label)
    } else {
      setImageUrl('')
      setLabel('')
    }
  }, [image])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!imageUrl.trim()) return
    await onSubmit({ image_url: imageUrl.trim(), label: label.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FileUpload
        label="Photo *"
        folder="about"
        previewMode="landscape"
        currentImage={imageUrl}
        onUpload={setImageUrl}
        onRemove={() => setImageUrl('')}
      />

      <div className="space-y-1.5">
        <Label htmlFor="about-label" className="text-xs font-medium text-foreground">
          Caption / Label
        </Label>
        <Input
          id="about-label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="e.g. Development, Design, Teamwork"
        />
        <p className="text-[11px] text-muted-foreground">
          Shown as the slide caption in the About carousel.
        </p>
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || !imageUrl.trim()}>
          {isLoading ? 'Saving…' : image ? 'Save changes' : 'Add photo'}
        </Button>
      </div>
    </form>
  )
}
