import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Upload, X, FileText, Loader2, Eye, Download, AlertCircle } from 'lucide-react'
import { convexClient } from '@/lib/convexClient'
import { api } from 'convex/_generated/api'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface ResumeUploadProps {
  onUpload: (url: string) => void
  onRemove?: () => void
  currentFile?: string
  className?: string
  label?: string
}

/** Prefer the cached /getImage route when reading a Convex storageId to avoid extra bandwidth on re-opens. */
function getFetchableUrl(url: string): string {
  try {
    const parsed = new URL(url)
    const storageId = parsed.searchParams.get('storageId')
    if (storageId && parsed.pathname.includes('downloadByStorageId')) {
      return `${parsed.origin}/getImage?storageId=${encodeURIComponent(storageId)}`
    }
  } catch {
    // Non-absolute URL; fall through
  }
  return url
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export const ResumeUpload = ({
  onUpload,
  onRemove,
  currentFile,
  className,
  label,
}: ResumeUploadProps) => {
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null)
  const [previewMeta, setPreviewMeta] = useState<{ mime: string; size: number } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const getDisplayName = (): string | null => {
    if (fileName) return fileName
    if (!currentFile) return null
    try {
      const parsed = new URL(currentFile)
      const encoded = parsed.searchParams.get('filename')
      if (encoded) return decodeURIComponent(encoded)
    } catch {
      // not a full URL
    }
    const lastSegment = currentFile.split('/').pop()?.split('?')[0]
    return lastSegment || null
  }
  const displayName = getDisplayName()

  // Fetch file into an inline Blob URL when preview modal opens so browsers render PDFs/images inline instead of downloading
  useEffect(() => {
    if (!previewOpen || !currentFile) return

    const controller = new AbortController()
    let objectUrl: string | null = null

    setPreviewLoading(true)
    setPreviewError(null)
    setPreviewBlobUrl(null)
    setPreviewMeta(null)

    const loadPreview = async () => {
      try {
        const primaryUrl = getFetchableUrl(currentFile)
        let res = await fetch(primaryUrl, { signal: controller.signal })
        if (!res.ok && primaryUrl !== currentFile) {
          res = await fetch(currentFile, { signal: controller.signal })
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`)

        const rawBlob = await res.blob()
        const lowerName = (displayName || '').toLowerCase()
        let mime = rawBlob.type || res.headers.get('content-type') || ''
        if (!mime || mime === 'application/octet-stream') {
          if (lowerName.endsWith('.pdf')) mime = 'application/pdf'
          else if (lowerName.endsWith('.png')) mime = 'image/png'
          else if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) mime = 'image/jpeg'
          else if (lowerName.endsWith('.webp')) mime = 'image/webp'
          else if (lowerName.endsWith('.gif')) mime = 'image/gif'
        }

        const typedBlob = mime && rawBlob.type !== mime ? new Blob([rawBlob], { type: mime }) : rawBlob
        objectUrl = URL.createObjectURL(typedBlob)
        setPreviewBlobUrl(objectUrl)
        setPreviewMeta({ mime: mime || 'application/pdf', size: typedBlob.size })
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        console.error('Resume preview error:', err)
        setPreviewError('Could not load an inline preview for this file.')
      } finally {
        setPreviewLoading(false)
      }
    }

    void loadPreview()

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [previewOpen, currentFile, displayName])

  const processFile = async (file: File) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please select a PDF or image file (JPG, PNG, WebP, GIF).',
        variant: 'destructive',
      })
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Please select a file smaller than 10 MB.',
        variant: 'destructive',
      })
      return
    }

    setFileName(file.name)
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

  const uploadFile = async (file: File) => {
    try {
      setUploading(true)
      const uploadUrl = await convexClient.mutation(api.files.generateUploadUrl, {})

      const result = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })

      if (!result.ok) throw new Error('Upload failed')

      const { storageId } = await result.json()
      const siteUrl = import.meta.env.VITE_CONVEX_SITE_URL || 'https://careful-wildcat-190.convex.site'
      const publicUrl = `${siteUrl}/downloadByStorageId?storageId=${storageId}&filename=${encodeURIComponent(file.name)}`

      onUpload(publicUrl)
    } catch (error) {
      console.error('Upload error:', error)
      toast({
        title: 'Upload failed',
        description: 'Could not upload the file. Please try again.',
        variant: 'destructive',
      })
      setFileName(null)
    } finally {
      setUploading(false)
    }
  }

  const removeFile = () => {
    setFileName(null)
    setPreviewOpen(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
    onRemove?.()
  }

  const isImage = previewMeta?.mime.startsWith('image/')
  const isPdf = previewMeta?.mime.includes('pdf')
  const typeTag = previewMeta
    ? isPdf
      ? 'PDF'
      : previewMeta.mime.split('/')[1]?.toUpperCase() || 'FILE'
    : null

  return (
    <div className={cn('space-y-2', className)}>
      {label && <Label className="text-xs font-medium text-foreground">{label}</Label>}

      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!uploading) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'rounded-lg border border-dashed bg-surface-inset p-3.5 transition-colors',
          dragging ? 'border-primary bg-primary/5' : 'border-border'
        )}
      >
        {displayName ? (
          <div className="space-y-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-primary">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground" title={displayName}>
                  {displayName}
                </p>
                <p className="text-[11px] text-muted-foreground">Ready for download in hero</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-muted-foreground hover:text-status-danger"
                onClick={removeFile}
                disabled={uploading}
                aria-label="Remove resume file"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentFile && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewOpen(true)}
                  disabled={uploading}
                  className="h-8 flex-1 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Open file
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="h-8 flex-1 text-xs"
              >
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                {uploading ? 'Uploading…' : 'Replace'}
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="flex w-full flex-col items-center justify-center gap-2 py-4 text-center"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <FileText className="h-4 w-4" />}
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">
                {uploading ? 'Uploading resume…' : 'Drop PDF or image here, or click to browse'}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">PDF, JPG, PNG, WebP · up to 10 MB</p>
            </div>
          </button>
        )}

        <Input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Inline File Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="flex h-[85vh] w-[calc(100%-2rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-3 space-y-0 border-b border-border py-3.5 pl-5 pr-12 text-left">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-inset text-primary">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="truncate text-sm font-semibold text-foreground">
                  {displayName || 'Resume preview'}
                </DialogTitle>
                <DialogDescription className="text-[11px] text-muted-foreground">
                  {previewMeta && typeTag
                    ? `${typeTag} · ${formatBytes(previewMeta.size)}`
                    : 'Inline document preview'}
                </DialogDescription>
              </div>
            </div>

            {currentFile && (
              <Button variant="outline" size="sm" asChild className="h-8 shrink-0 text-xs">
                <a href={currentFile} download={displayName || undefined}>
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
              </Button>
            )}
          </DialogHeader>

          <div className="flex-1 overflow-auto bg-surface-inset">
            {previewLoading ? (
              <div className="flex h-full items-center justify-center gap-2.5 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span>Loading preview…</span>
              </div>
            ) : previewError ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
                <AlertCircle className="h-5 w-5 text-status-danger" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">Preview unavailable</p>
                  <p className="text-xs text-muted-foreground">{previewError}</p>
                </div>
                {currentFile && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={currentFile} download={displayName || undefined}>
                      <Download className="h-3.5 w-3.5" />
                      Download file instead
                    </a>
                  </Button>
                )}
              </div>
            ) : previewBlobUrl ? (
              isImage ? (
                <div className="flex min-h-full items-center justify-center p-6">
                  <img
                    src={previewBlobUrl}
                    alt={displayName || 'Resume preview'}
                    className="max-h-full max-w-full rounded-md border border-border object-contain shadow-lg"
                  />
                </div>
              ) : (
                <iframe
                  src={`${previewBlobUrl}#toolbar=1&navpanes=0`}
                  title={displayName || 'Resume preview'}
                  className="h-full w-full border-0"
                />
              )
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
