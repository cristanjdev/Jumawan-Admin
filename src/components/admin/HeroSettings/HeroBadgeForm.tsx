import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { HeroSetting, HeroBadgeFormData } from '@/lib/types/hero.types'

interface HeroBadgeFormProps {
  badge?: HeroSetting
  onSubmit: (data: HeroBadgeFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
  nextOrderIndex?: number
}

const getInitialFormData = (nextOrderIndex: number): HeroBadgeFormData => ({
  value: '',
  order_index: nextOrderIndex,
  is_active: true,
})

export function HeroBadgeForm({
  badge,
  onSubmit,
  onCancel,
  isLoading = false,
  nextOrderIndex = 0,
}: HeroBadgeFormProps) {
  const [formData, setFormData] = useState<HeroBadgeFormData>(getInitialFormData(nextOrderIndex))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (badge) {
      setFormData({
        value: badge.value,
        order_index: badge.order_index,
        is_active: badge.is_active,
      })
    } else {
      setFormData(getInitialFormData(nextOrderIndex))
    }
    setError(null)
  }, [badge, nextOrderIndex])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.value.trim()) {
      setError('Badge text is required.')
      return
    }
    await onSubmit({ ...formData, value: formData.value.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="badge-value" className="text-xs font-medium text-foreground">
          Badge text *
        </Label>
        <Input
          id="badge-value"
          value={formData.value}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, value: e.target.value }))
            if (error) setError(null)
          }}
          placeholder="e.g. Full-Stack Developer"
          autoFocus
        />
        {error && <p className="text-xs text-status-danger">{error}</p>}
      </div>

      <div className="flex items-center justify-between rounded-md border border-border bg-surface-inset px-3.5 py-2.5">
        <div>
          <Label htmlFor="badge-active" className="cursor-pointer text-xs font-medium text-foreground">
            Show in hero
          </Label>
          <p className="text-[11px] text-muted-foreground">
            Hidden badges stay saved without displaying on the portfolio.
          </p>
        </div>
        <Switch
          id="badge-active"
          checked={formData.is_active}
          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, is_active: checked }))}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving…' : badge ? 'Save changes' : 'Add badge'}
        </Button>
      </div>
    </form>
  )
}
