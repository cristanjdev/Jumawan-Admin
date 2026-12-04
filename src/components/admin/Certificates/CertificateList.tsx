import { CertificateCard } from './CertificateCard'
import { Certificate } from '@/lib/types'
import { Award, Edit, ExternalLink, ShieldCheck, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDeleteDialog, EmptyState, MediaThumbnail, StatusBadge } from '@/components/admin/shared'
import { formatMonthYear } from '@/lib/utils'

interface CertificateListProps {
  certificates: Certificate[]
  viewMode: 'grid' | 'list'
  showTypeBadge: boolean
  hasSearch: boolean
  onAdd: () => void
  onClearSearch: () => void
  onEdit: (certificate: Certificate) => void
  onDelete: (id: string) => Promise<void> | void
}

export const CertificateList = ({
  certificates,
  viewMode,
  showTypeBadge,
  hasSearch,
  onAdd,
  onClearSearch,
  onEdit,
  onDelete,
}: CertificateListProps) => {
  if (certificates.length === 0) {
    return hasSearch ? (
      <EmptyState
        icon={<Award className="h-4 w-4" />}
        title="No matching certificates"
        description="No certificates matched your search term in this category."
        action={
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            Clear search
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={<Award className="h-4 w-4" />}
        title="No certificates in this tab yet"
        description="Add certificates along with optional verification links or proof screenshots."
        action={
          <Button size="sm" onClick={onAdd}>
            Add certificate
          </Button>
        }
      />
    )
  }

  if (viewMode === 'grid') {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {certificates.map((cert) => {
          const certType = cert.type || 'participation'
          const hasVerification = Boolean(cert.credential_url || cert.verification_image_url)

          return (
            <article
              key={cert.id}
              className="flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-card shadow-surface transition-colors hover:border-primary/35"
            >
              <div className="flex flex-1 flex-col gap-3.5 p-4 sm:flex-row sm:items-stretch">
                <MediaThumbnail
                  src={cert.image_url}
                  alt={cert.title}
                  className="aspect-[16/10] w-full sm:aspect-auto sm:w-36 sm:min-h-[104px] sm:self-stretch xl:w-44"
                  fallbackIcon={<Award className="h-5 w-5" />}
                />
                <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {showTypeBadge && (
                      <StatusBadge
                        tone={certType === 'recognition' ? 'featured' : 'neutral'}
                        label={certType}
                      />
                    )}
                    {hasVerification && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-status-success/30 bg-status-success/10 px-1.5 py-0.5 text-[10px] font-medium text-status-success">
                        <ShieldCheck className="h-3 w-3" />
                        {cert.verification_image_url ? 'Proof attached' : 'Verified URL'}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onEdit(cert)}
                    className="block w-full truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                    title={cert.title}
                  >
                    {cert.title}
                  </button>

                  <p className="truncate text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/85">{cert.issuer}</span>
                    <span> · </span>
                    <span className="tabular-nums">{formatMonthYear(cert.issue_date)}</span>
                  </p>

                  {cert.description && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {cert.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border bg-surface-inset/50 px-4 py-2">
                <div className="min-w-0 flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <span>#{cert.order_index}</span>
                  {cert.credential_id && (
                    <>
                      <span>·</span>
                      <span className="truncate">ID {cert.credential_id}</span>
                    </>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {cert.credential_url && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" asChild title="Verify certificate">
                      <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" aria-label="Verify">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onEdit(cert)}
                    aria-label={`Edit ${cert.title}`}
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <ConfirmDeleteDialog
                    title="Delete certificate"
                    itemName={cert.title}
                    onConfirm={() => onDelete(cert.id)}
                    trigger={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:bg-status-danger/10 hover:text-status-danger"
                        aria-label={`Delete ${cert.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    }
                  />
                </div>
              </div>
            </article>
          )
        })}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-surface">
      <div className="hidden items-center justify-between border-b border-border bg-surface-inset/70 px-4 py-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:flex">
        <span>Credential &amp; Issuer</span>
        <span>Verification &amp; Actions</span>
      </div>
      <div className="divide-y divide-border">
        {certificates.map((certificate) => (
          <CertificateCard
            key={certificate.id}
            certificate={certificate}
            showTypeBadge={showTypeBadge}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  )
}
