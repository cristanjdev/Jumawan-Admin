import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FileUpload } from '@/components/ui/FileUpload'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Certificate, CertificateFormData } from '@/lib/types'
import { FormSection, FormActionsFooter } from '@/components/admin/shared'

interface CertificateFormProps {
  certificate?: Certificate | null
  defaultType?: 'participation' | 'recognition'
  nextOrderIndex?: number
  onSubmit: (data: Omit<Certificate, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const createEmpty = (
  defaultType: 'participation' | 'recognition',
  nextOrderIndex: number
): CertificateFormData => ({
  title: '',
  issuer: '',
  issue_date: '',
  credential_id: '',
  credential_url: '',
  verification_image_url: '',
  image_url: '',
  description: '',
  order_index: nextOrderIndex,
  type: defaultType,
})

export const CertificateForm = ({
  certificate,
  defaultType = 'participation',
  nextOrderIndex = 0,
  onSubmit,
  onCancel,
  isLoading,
}: CertificateFormProps) => {
  const [formData, setFormData] = useState<CertificateFormData>(() =>
    createEmpty(defaultType, nextOrderIndex)
  )

  useEffect(() => {
    if (certificate) {
      setFormData({
        title: certificate.title,
        issuer: certificate.issuer,
        issue_date: certificate.issue_date,
        credential_id: certificate.credential_id || '',
        credential_url: certificate.credential_url || '',
        verification_image_url: certificate.verification_image_url || '',
        image_url: certificate.image_url || '',
        description: certificate.description || '',
        order_index: certificate.order_index,
        type: certificate.type || 'participation',
      })
    } else {
      setFormData(createEmpty(defaultType, nextOrderIndex))
    }
  }, [certificate, defaultType, nextOrderIndex])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit({
      ...formData,
      title: formData.title.trim(),
      issuer: formData.issuer.trim(),
      credential_id: formData.credential_id?.trim() || '',
      credential_url: formData.credential_url?.trim() || '',
      description: formData.description?.trim() || '',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection title="Certificate Details">
        <div className="space-y-1.5">
          <Label htmlFor="cert-title" className="text-xs font-medium text-foreground">
            Title *
          </Label>
          <Input
            id="cert-title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. TOPCIT Level 3 Certification"
            required
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cert-issuer" className="text-xs font-medium text-foreground">
              Issuer *
            </Label>
            <Input
              id="cert-issuer"
              value={formData.issuer}
              onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
              placeholder="Issuing organization"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cert-type" className="text-xs font-medium text-foreground">
              Category
            </Label>
            <Select
              value={formData.type}
              onValueChange={(value: 'participation' | 'recognition') =>
                setFormData({ ...formData, type: value })
              }
            >
              <SelectTrigger id="cert-type">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="participation">Participation</SelectItem>
                <SelectItem value="recognition">Recognition</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cert-date" className="text-xs font-medium text-foreground">
              Issue Date *
            </Label>
            <Input
              id="cert-date"
              type="date"
              value={formData.issue_date}
              onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cert-order" className="text-xs font-medium text-foreground">
              Display Order
            </Label>
            <Input
              id="cert-order"
              type="number"
              value={formData.order_index}
              onChange={(e) =>
                setFormData({ ...formData, order_index: parseInt(e.target.value, 10) || 0 })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cert-desc" className="text-xs font-medium text-foreground">
            Description
          </Label>
          <Textarea
            id="cert-desc"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Short context about what this certificate recognizes"
            rows={3}
          />
        </div>
      </FormSection>

      <FormSection
        title="Certificate Image"
        description="Main scan or digital certificate displayed on the card and zoom modal."
      >
        <FileUpload
          folder="certificates"
          previewMode="landscape"
          currentImage={formData.image_url}
          onUpload={(url) => setFormData((prev) => ({ ...prev, image_url: url }))}
          onRemove={() => setFormData((prev) => ({ ...prev, image_url: '' }))}
        />
      </FormSection>

      <FormSection
        title="Verification (Optional)"
        description="Credential ID, verification link, or a screenshot proving authenticity."
      >
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cert-cred-id" className="text-xs font-medium text-foreground">
              Credential ID
            </Label>
            <Input
              id="cert-cred-id"
              value={formData.credential_id}
              onChange={(e) => setFormData({ ...formData, credential_id: e.target.value })}
              placeholder="e.g. CERT-2026-0142"
              className="font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cert-cred-url" className="text-xs font-medium text-foreground">
              Verification URL
            </Label>
            <Input
              id="cert-cred-url"
              type="url"
              value={formData.credential_url}
              onChange={(e) => setFormData({ ...formData, credential_url: e.target.value })}
              placeholder="https://..."
            />
          </div>
        </div>

        <FileUpload
          label="Verification Proof Screenshot"
          folder="certificates"
          previewMode="landscape"
          currentImage={formData.verification_image_url}
          onUpload={(url) => setFormData((prev) => ({ ...prev, verification_image_url: url }))}
          onRemove={() => setFormData((prev) => ({ ...prev, verification_image_url: '' }))}
        />
      </FormSection>

      <FormActionsFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving…' : certificate ? 'Save changes' : 'Create certificate'}
        </Button>
      </FormActionsFooter>
    </form>
  )
}
