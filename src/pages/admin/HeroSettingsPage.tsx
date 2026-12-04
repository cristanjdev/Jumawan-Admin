import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Plus, ChevronDown, AlertCircle } from 'lucide-react'
import { HeroBadgeList } from '@/components/admin/HeroSettings/HeroBadgeList'
import { HeroBadgeForm } from '@/components/admin/HeroSettings/HeroBadgeForm'
import { PortraitStylePicker } from '@/components/admin/HeroSettings/PortraitStylePicker'
import {
  DEFAULT_PORTRAIT_STYLE,
  PORTRAIT_STYLES,
  isPortraitStyle,
  type PortraitStyle,
} from '@/lib/portrait-styles'
import { FileUpload } from '@/components/ui/FileUpload'
import { ResumeUpload } from '@/components/ui/ResumeUpload'
import { useHeroSettings } from '@/hooks/useHeroSettings'
import { HeroSetting, HeroBadgeFormData } from '@/lib/types/hero.types'
import { useToast } from '@/hooks/use-toast'
import { PageHeader, PageSkeleton, EmptyState, StatusBadge } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

export function HeroSettingsPage() {
  const {
    badges,
    resume,
    profileImage,
    hoverLogo,
    portraitStyle,
    depthMap,
    loading,
    error,
    createBadge,
    updateSetting,
    deleteSetting,
    toggleActive,
    reorderBadges,
    updateResume,
    updateProfileImage,
    updateHoverLogo,
    updatePortraitStyle,
    updateDepthMap,
  } = useHeroSettings()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingBadge, setEditingBadge] = useState<HeroSetting | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [savingStyle, setSavingStyle] = useState<PortraitStyle | null>(null)
  const [depthExpanded, setDepthExpanded] = useState(false)
  const { toast } = useToast()

  const currentStyle = isPortraitStyle(portraitStyle?.value)
    ? portraitStyle.value
    : DEFAULT_PORTRAIT_STYLE
  const showDepthPanel = currentStyle === 'depth' || depthExpanded

  if (loading) {
    return <PageSkeleton variant="settings" />
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Hero"
          description="Configure hero photography, brand mark, resume file, 3D portrait style, and role badges"
        />
        <EmptyState
          icon={<AlertCircle className="h-4 w-4 text-status-danger" />}
          title="Could not load hero settings"
          description={error}
        />
      </div>
    )
  }

  const handleOpenAdd = () => {
    setEditingBadge(null)
    setIsDialogOpen(true)
  }

  const handleOpenEdit = (badge: HeroSetting) => {
    setEditingBadge(badge)
    setIsDialogOpen(true)
  }

  const handleFormSubmit = async (data: HeroBadgeFormData) => {
    setFormLoading(true)
    try {
      if (editingBadge) {
        await updateSetting({ id: editingBadge.id, ...data })
        toast({ title: 'Badge updated' })
      } else {
        await createBadge(data)
        toast({ title: 'Badge added' })
      }
      setIsDialogOpen(false)
      setEditingBadge(null)
    } catch {
      toast({
        title: 'Save failed',
        description: `Could not ${editingBadge ? 'update' : 'create'} the badge.`,
        variant: 'destructive',
      })
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteBadge = async (id: string) => {
    try {
      await deleteSetting(id)
      toast({ title: 'Badge deleted' })
    } catch {
      toast({ title: 'Delete failed', description: 'Could not delete the badge.', variant: 'destructive' })
    }
  }

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await toggleActive(id, isActive)
      toast({ title: isActive ? 'Badge visible' : 'Badge hidden' })
    } catch {
      toast({ title: 'Update failed', description: 'Could not update badge visibility.', variant: 'destructive' })
    }
  }

  const handleReorderBadges = async (items: { id: string; order_index: number }[]) => {
    try {
      await reorderBadges(items)
      toast({ title: 'Badge order saved' })
    } catch {
      toast({ title: 'Reorder failed', description: 'Could not save the new order.', variant: 'destructive' })
    }
  }

  const runAssetUpdate = async (fn: () => Promise<unknown>, successTitle: string, failMsg: string) => {
    try {
      await fn()
      toast({ title: successTitle })
    } catch {
      toast({ title: 'Update failed', description: failMsg, variant: 'destructive' })
    }
  }

  const handlePortraitStyleChange = async (style: PortraitStyle) => {
    setSavingStyle(style)
    try {
      await updatePortraitStyle(style)
      const label = PORTRAIT_STYLES.find((s) => s.id === style)?.name ?? style
      toast({
        title: 'Portrait style saved',
        description: `Selected "${label}". Publish site when ready to push it live.`,
      })
    } catch {
      toast({ title: 'Save failed', description: 'Could not save portrait style.', variant: 'destructive' })
    } finally {
      setSavingStyle(null)
    }
  }

  const visibleBadgeCount = badges.filter((b) => b.is_active).length
  const currentStyleName = PORTRAIT_STYLES.find((s) => s.id === currentStyle)?.name ?? currentStyle

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hero"
        description="Configure portrait presentation, role badges, photography, brand mark, and resume file"
        meta={<StatusBadge tone="neutral" label={`Style: ${currentStyleName}`} />}
      />

      {/* Asymmetric Two-Column Hero Workbench */}
      <div className="grid items-start gap-6 xl:grid-cols-[1fr_360px]">
        {/* Left Main Configuration Column */}
        <div className="min-w-0 space-y-6">
          {/* Portrait Style + Contextual Depth Map */}
          <Card>
            <CardHeader>
              <CardTitle>3D Portrait Style</CardTitle>
              <CardDescription>
                Choose how your hero photo renders. Saved to Convex immediately; click Publish site to push changes live.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <PortraitStylePicker
                value={currentStyle}
                onChange={handlePortraitStyleChange}
                saving={savingStyle}
              />

              <div className="rounded-lg border border-border bg-surface-inset">
                <button
                  type="button"
                  onClick={() => setDepthExpanded((prev) => !prev)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-foreground"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span>Depth Map Asset</span>
                    <StatusBadge
                      tone={depthMap?.value ? 'active' : 'neutral'}
                      label={depthMap?.value ? 'Uploaded' : 'Optional'}
                    />
                    {currentStyle !== 'depth' && (
                      <span className="hidden font-normal text-muted-foreground sm:inline">
                        — used only by “3D photo (depth map)”
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                      showDepthPanel && 'rotate-180'
                    )}
                  />
                </button>
                {showDepthPanel && (
                  <div className="border-t border-border px-4 py-4">
                    <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
                      Grayscale map matching your profile photo dimensions (near = white, far = black).
                      If omitted, the 3D photo style falls back to a gentle built-in depth plane.
                    </p>
                    <FileUpload
                      folder="hero"
                      previewMode="square"
                      currentImage={depthMap?.value}
                      onUpload={(url) =>
                        runAssetUpdate(() => updateDepthMap(url), 'Depth map updated', 'Could not save depth map.')
                      }
                      onRemove={() =>
                        runAssetUpdate(() => updateDepthMap(''), 'Depth map removed', 'Could not remove depth map.')
                      }
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Role Badges */}
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle>Role Badges</CardTitle>
                  <StatusBadge
                    tone="neutral"
                    label={`${visibleBadgeCount} visible · ${badges.length} total`}
                  />
                </div>
                <CardDescription className="mt-1">
                  Short labels displayed beneath your name in the hero.
                </CardDescription>
              </div>
              <Button onClick={handleOpenAdd} size="sm">
                <Plus className="h-3.5 w-3.5" />
                Add badge
              </Button>
            </CardHeader>
            <CardContent>
              <HeroBadgeList
                badges={badges}
                loading={loading}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteBadge}
                onToggleActive={handleToggleActive}
                onReorder={handleReorderBadges}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Sticky Media & Resume Rail */}
        <aside className="space-y-5 xl:sticky xl:top-20">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Profile Photo</CardTitle>
              <CardDescription>Main portrait photo used in all 3D hero styles.</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUpload
                folder="hero"
                previewMode="square"
                currentImage={profileImage?.value}
                onUpload={(url) =>
                  runAssetUpdate(() => updateProfileImage(url), 'Profile photo updated', 'Could not save profile photo.')
                }
                onRemove={() =>
                  runAssetUpdate(() => updateProfileImage(''), 'Profile photo removed', 'Could not remove profile photo.')
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Brand Logo</CardTitle>
              <CardDescription>Shown on the coin reverse &amp; developer ID badge.</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUpload
                folder="hero"
                previewMode="contain"
                currentImage={hoverLogo?.value}
                onUpload={(url) =>
                  runAssetUpdate(() => updateHoverLogo(url), 'Brand logo updated', 'Could not save brand logo.')
                }
                onRemove={() =>
                  runAssetUpdate(() => updateHoverLogo(''), 'Brand logo removed', 'Could not remove brand logo.')
                }
                hint="Transparent PNG or SVG works best on dark surfaces."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Resume / CV</CardTitle>
              <CardDescription>Served via the Download Resume button in the hero.</CardDescription>
            </CardHeader>
            <CardContent>
              <ResumeUpload
                currentFile={resume?.value}
                onUpload={(url) =>
                  runAssetUpdate(() => updateResume(url), 'Resume updated', 'Could not save resume file.')
                }
                onRemove={() =>
                  runAssetUpdate(() => updateResume(''), 'Resume removed', 'Could not remove resume file.')
                }
              />
            </CardContent>
          </Card>
        </aside>
      </div>

      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open)
          if (!open) setEditingBadge(null)
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingBadge ? 'Edit Role Badge' : 'Add Role Badge'}</DialogTitle>
            <DialogDescription>
              {editingBadge
                ? 'Update the text or visibility of this hero badge.'
                : 'Add a role label to display beneath your name in the hero.'}
            </DialogDescription>
          </DialogHeader>
          <HeroBadgeForm
            badge={editingBadge || undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setIsDialogOpen(false)
              setEditingBadge(null)
            }}
            isLoading={formLoading}
            nextOrderIndex={badges.length}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
