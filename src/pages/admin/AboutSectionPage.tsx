import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, ArrowRight } from 'lucide-react'
import { AboutImageList } from '@/components/admin/About/AboutImageList'
import { AboutImageForm } from '@/components/admin/About/AboutImageForm'
import { useAboutSection } from '@/hooks/useAboutSection'
import { AboutSectionImage } from '@/lib/types/about.types'
import { useToast } from '@/hooks/use-toast'
import { PageHeader, FilterBar, PageSkeleton, StatusBadge } from '@/components/admin/shared'

export function AboutSectionPage() {
  const {
    images: aboutImages,
    loading,
    createImage,
    updateImage,
    deleteImage,
    toggleActive,
    reorderImages,
  } = useAboutSection()

  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<AboutSectionImage | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const { toast } = useToast()

  const visibleSlides = useMemo(
    () => aboutImages.filter((i) => i.is_active),
    [aboutImages]
  )

  const filteredImages = useMemo(() => {
    if (visibilityFilter === 'visible') return aboutImages.filter((i) => i.is_active)
    if (visibilityFilter === 'hidden') return aboutImages.filter((i) => !i.is_active)
    return aboutImages
  }, [aboutImages, visibilityFilter])

  const openAdd = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (img: AboutSectionImage) => {
    setEditing(img)
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditing(null)
  }

  const handleSubmit = async (data: { image_url: string; label: string }) => {
    setFormLoading(true)
    try {
      if (editing) {
        await updateImage({ id: editing.id, ...data })
        toast({ title: 'Photo updated' })
      } else {
        await createImage({
          image_url: data.image_url,
          label: data.label,
          order_index: aboutImages.length,
        })
        toast({ title: 'Photo added to carousel' })
      }
      closeDialog()
    } catch {
      toast({
        title: 'Save failed',
        description: `Could not ${editing ? 'update' : 'add'} carousel photo.`,
        variant: 'destructive',
      })
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteImage(id)
      toast({ title: 'Photo removed' })
    } catch {
      toast({ title: 'Delete failed', description: 'Could not remove photo.', variant: 'destructive' })
    }
  }

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await toggleActive(id, isActive)
      toast({ title: isActive ? 'Slide visible' : 'Slide hidden' })
    } catch {
      toast({ title: 'Update failed', description: 'Could not change visibility.', variant: 'destructive' })
    }
  }

  const handleReorder = async (items: { id: string; order_index: number }[]) => {
    try {
      await reorderImages(items)
      toast({ title: 'Slide order saved' })
    } catch {
      toast({ title: 'Reorder failed', description: 'Could not save new order.', variant: 'destructive' })
    }
  }

  if (loading && aboutImages.length === 0) {
    return <PageSkeleton variant="grid" />
  }

  const hiddenCount = aboutImages.length - visibleSlides.length

  return (
    <div className="space-y-5">
      <PageHeader
        title="About Carousel"
        description="Photos cycled in the About section slideshow, ordered left to right"
        meta={
          aboutImages.length > 0 ? (
            <StatusBadge
              tone="neutral"
              label={`${visibleSlides.length} visible · ${aboutImages.length} total`}
            />
          ) : undefined
        }
        actions={
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5" />
            Add photo
          </Button>
        }
      />

      {/* Live Sequence Preview Strip */}
      {visibleSlides.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-xs shadow-surface">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Active sequence:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {visibleSlides.map((slide, idx) => (
              <span key={slide.id} className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(slide)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-inset px-2 py-0.5 text-xs text-foreground transition-colors hover:border-primary/40"
                >
                  <span className="font-mono text-[10px] text-primary">0{idx + 1}</span>
                  <span>{slide.label || 'Untitled'}</span>
                </button>
                {idx < visibleSlides.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-muted-foreground/50" />
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {aboutImages.length > 0 && (
        <FilterBar
          rightSlot={
            <span className="tabular-nums">
              {visibilityFilter !== 'all'
                ? 'Switch to All to reorder slides'
                : `${aboutImages.length} slides`}
            </span>
          }
        >
          <Tabs
            value={visibilityFilter}
            onValueChange={(v) => setVisibilityFilter(v as 'all' | 'visible' | 'hidden')}
          >
            <TabsList>
              <TabsTrigger value="all">
                All <span className="tabular-nums text-muted-foreground">({aboutImages.length})</span>
              </TabsTrigger>
              <TabsTrigger value="visible">
                Visible <span className="tabular-nums text-muted-foreground">({visibleSlides.length})</span>
              </TabsTrigger>
              <TabsTrigger value="hidden">
                Hidden <span className="tabular-nums text-muted-foreground">({hiddenCount})</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </FilterBar>
      )}

      <AboutImageList
        images={filteredImages}
        canReorder={visibilityFilter === 'all'}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        onToggleActive={handleToggleActive}
        onReorder={handleReorder}
      />

      <Dialog open={dialogOpen} onOpenChange={(open) => (open ? setDialogOpen(true) : closeDialog())}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Carousel Photo' : 'Add Carousel Photo'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Replace the photo or update its slide label.'
                : 'Upload a photo for the About section slideshow.'}
            </DialogDescription>
          </DialogHeader>
          <AboutImageForm
            image={editing}
            onSubmit={handleSubmit}
            onCancel={closeDialog}
            isLoading={formLoading}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
