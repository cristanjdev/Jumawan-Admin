import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, X, Image as ImageIcon, Loader2, Link2 } from 'lucide-react'
import { convexClient } from '@/lib/convexClient'
import { api } from 'convex/_generated/api'
import { useToast } from '@/hooks/use-toast'
import { compressImage } from '@/lib/compressImage'
import { SiteImage } from '@/components/ui/SiteImage'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  onUpload: (url: string) => void
  onRemove?: () => void
  currentImage?: string
  folder: 'projects' | 'experience' | 'education' | 'certificates' | 'profile' | 'tools' | 'hero' | 'about'
  className?: string
  /** Optional label above the uploader. Omit when the parent renders its own label. */
  label?: string
  /** Optional short helper text shown below the dropzone. */
  hint?: string
  /** Visual framing for the image preview. */
  previewMode?: 'landscape' | 'square' | 'contain'
  /** Allow switching between file upload and pasting an external image URL. */
  allowUrlInput?: boolean
}

export const FileUpload = ({
  onUpload,
  onRemove,
  currentImage,
  folder,
  className,
  label,
  hint,
  previewMode = 'landscape',
  allowUrlInput = false,
}: FileUploadProps) => {
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [mode, setMode] = useState<'upload' | 'url'>('upload')
  const [urlDraft, setUrlDraft] = useState(currentImage || '')
  const [preview, setPreview] = useState<string | null>(currentImage || null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  // Always sync preview when currentImage changes (including clearing to empty string)
  useEffect(() => {
    setPreview(currentImage || null)
    setUrlDraft(currentImage || '')
  }, [currentImage])

  const maxSize = folder === 'hero' ? 15 * 1024 * 1024 : 5 * 1024 * 1024
  const maxLabel = folder === 'hero' ? '15 MB' : '5 MB'

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid file type',
        description: 'Please choose an image file (JPG, PNG, WebP, GIF, or SVG).',
        variant: 'destructive',
      })
      return
    }

    if (file.size > maxSize) {
      toast({
        title: 'File too large',
        description: `Please select an image smaller than ${maxLabel}.`,
        variant: 'destructive',
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => setPreview((e.target?.result as string) || null)
    reader.readAsDataURL(file)

    await uploadFile(file)
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    await processFile(file)
  }

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (uploading) return
    const file = event.dataTransfer.files?.[0]
    if (file) await processFile(file)
  }

  const uploadFile = async (original: File) => {
    try {
      setUploading(true)
      const file = await compressImage(original, folder)
      const uploadUrl = await convexClient.mutation(api.files.generateUploadUrl, {})

      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })

      if (!result.ok) throw new Error('Upload failed')

      const { storageId } = await result.json()
      const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL || 'https://careful-wildcat-190.convex.site'
      const publicUrl = `${siteUrl}/getImage?storageId=${storageId}`

      onUpload(publicUrl)
    } catch (error) {
      console.error('Upload error:', error)
      toast({
        title: 'Upload failed',
        description: 'Could not upload the image. Please try again.',
        variant: 'destructive',
      })
      setPreview(currentImage || null)
    } finally {
      setUploading(false)
    }
  }

  const removeImage = () => {
    setPreview(null)
    setUrlDraft('')
    if (fileInputRef.current) fileInputRef.current.value = ''
    onRemove?.()
  }

  const applyUrl = () => {
    const trimmed = urlDraft.trim()
    if (!trimmed) {
      removeImage()
      return
    }
    setPreview(trimmed)
    onUpload(trimmed)
  }

  const previewFrameClass =
    previewMode === 'square'
      ? 'h-36 w-36 mx-auto object-cover rounded-md'
      : previewMode === 'contain'
        ? 'h-24 w-full object-contain p-3'
        : 'h-36 w-full object-cover rounded-md'

  return (
    <div className={cn('space-y-2', className)}>
      {(label || allowUrlInput) && (
        <div className="flex items-center justify-between gap-2">
          {label ? <Label className="text-xs font-medium text-foreground">{label}</Label> : <span />}
          {allowUrlInput && (
            <div className="inline-flex rounded-md border border-border bg-surface-inset p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setMode('upload')}
                className={cn(
                  'rounded-[4px] px-2 py-0.5 font-medium transition-colors',
                  mode === 'upload' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Upload
              </button>
              <button
                type="button"
                onClick={() => setMode('url')}
                className={cn(
                  'rounded-[4px] px-2 py-0.5 font-medium transition-colors',
                  mode === 'url' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                URL
              </button>
            </div>
          )}
        </div>
      )}

      {mode === 'url' && allowUrlInput ? (
        <div className="space-y-2.5 rounded-lg border border-border bg-surface-inset p-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onBlur={applyUrl}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    applyUrl()
                  }
                }}
                placeholder="https://cdn.jsdelivr.net/gh/devicons/..."
                className="pl-8 font-mono text-xs"
              />
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={applyUrl} className="h-9 px-3">
              Apply
            </Button>
          </div>
          {preview && (
            <div className="relative flex items-center justify-center rounded-md border border-border bg-card/80 p-2">
              <SiteImage src={preview} alt="Preview" className="h-14 w-14 object-contain" />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={removeImage}
                aria-label="Remove image"
                className="absolute right-1.5 top-1.5 h-6 w-6 text-muted-foreground hover:text-status-danger"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            if (!uploading) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'rounded-lg border border-dashed bg-surface-inset p-3 transition-colors',
            dragging ? 'border-primary bg-primary/10' : 'border-input hover:border-primary/40'
          )}
        >
          {preview ? (
            <div className="space-y-2.5">
              <div
                className={cn(
                  'relative overflow-hidden rounded-md border border-border',
                  previewMode === 'contain' ? 'bg-secondary/60' : 'bg-background'
                )}
              >
                <SiteImage src={preview} alt="Uploaded preview" className={previewFrameClass} />
                {uploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/75">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 top-2 h-7 w-7 border border-border bg-background/85 text-muted-foreground hover:text-status-danger"
                  onClick={removeImage}
                  disabled={uploading}
                  aria-label="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">
                  {uploading ? 'Compressing & uploading…' : 'Drop a new file or click replace'}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="h-7 px-2.5 text-xs"
                >
                  <Upload className="h-3 w-3" />
                  Replace
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex w-full flex-col items-center justify-center gap-2 py-5 text-center transition-colors focus-visible:outline-none"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <ImageIcon className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">
                  {uploading ? 'Uploading image…' : 'Drop image here or click to browse'}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  JPG, PNG, WebP, GIF · up to {maxLabel}
                </p>
              </div>
            </button>
          )}

          <Input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      )}

      {hint && <p className="text-[11px] text-muted-foreground leading-relaxed">{hint}</p>}
    </div>
  )
}
