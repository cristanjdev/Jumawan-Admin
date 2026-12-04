import { Button } from '@/components/ui/button'
import { Edit, Trash2, ExternalLink, Award, ShieldCheck } from 'lucide-react'
import { Certificate } from '@/lib/types'
import { ConfirmDeleteDialog, MediaThumbnail, StatusBadge } from '@/components/admin/shared'
import { formatMonthYear } from '@/lib/utils'

interface CertificateCardProps {
  certificate: Certificate
  showTypeBadge: boolean
  onEdit: (certificate: Certificate) => void
  onDelete: (id: string) => Promise<void> | void
}

export const CertificateCard = ({
  certificate,
  showTypeBadge,
  onEdit,
  onDelete,
}: CertificateCardProps) => {
  const certType = certificate.type || 'participation'
  const hasVerification = Boolean(certificate.credential_url || certificate.verification_image_url)

  return (
    <div className="flex flex-col gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-hover sm:flex-row sm:items-stretch sm:gap-4">
      <MediaThumbnail
        src={certificate.image_url}
        alt={certificate.title}
        className="aspect-[16/10] w-full sm:aspect-auto sm:w-32 sm:min-h-[84px] sm:self-stretch md:w-40"
        fallbackIcon={<Award className="h-5 w-5" />}
      />

      <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(certificate)}
            className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            {certificate.title}
          </button>
          {showTypeBadge && (
            <StatusBadge
              tone={certType === 'recognition' ? 'featured' : 'neutral'}
              label={certType}
            />
          )}
          {hasVerification && (
            <span className="inline-flex items-center gap-1 rounded-md border border-status-success/30 bg-status-success/10 px-1.5 py-0.5 text-[10px] font-medium text-status-success">
              <ShieldCheck className="h-3 w-3" />
              {certificate.verification_image_url ? 'Proof attached' : 'Verified URL'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
          <span className="font-medium text-foreground/85">{certificate.issuer}</span>
          <span>·</span>
          <span className="tabular-nums">{formatMonthYear(certificate.issue_date)}</span>
          {certificate.credential_id && (
            <>
              <span>·</span>
              <span className="font-mono text-[11px]">ID: {certificate.credential_id}</span>
            </>
          )}
        </div>

        {certificate.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {certificate.description}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-1 sm:flex-col sm:items-end sm:justify-between">
        <div className="flex items-center gap-1">
          {certificate.credential_url && (
            <Button variant="ghost" size="icon" asChild title="Open verification link">
              <a
                href={certificate.credential_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Verify certificate"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onEdit(certificate)}
            aria-label={`Edit ${certificate.title}`}
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>
          <ConfirmDeleteDialog
            title="Delete certificate"
            itemName={certificate.title}
            onConfirm={() => onDelete(certificate.id)}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Delete ${certificate.title}`}
                className="hover:bg-status-danger/10 hover:text-status-danger"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            }
          />
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground/80">
          order #{certificate.order_index}
        </span>
      </div>
    </div>
  )
}
