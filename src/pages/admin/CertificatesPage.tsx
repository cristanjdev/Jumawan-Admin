import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, LayoutGrid, LayoutList } from 'lucide-react'
import { CertificateForm } from '@/components/admin/Certificates/CertificateForm'
import { CertificateList } from '@/components/admin/Certificates/CertificateList'
import {
  useCertificates,
  useCreateCertificate,
  useUpdateCertificate,
  useDeleteCertificate,
} from '@/hooks/useCertificates'
import { useToast } from '@/hooks/use-toast'
import { Certificate } from '@/lib/types'
import { PageHeader, FilterBar, EditorDrawer, PageSkeleton, StatusBadge } from '@/components/admin/shared'
import { cn } from '@/lib/utils'

type CertTab = 'all' | 'participation' | 'recognition'

export const CertificatesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingCertificate, setEditingCertificate] = useState<Certificate | null>(null)
  const [activeTab, setActiveTab] = useState<CertTab>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')

  const { data: certificatesData, isLoading } = useCertificates(1, 200)
  const createCertificate = useCreateCertificate()
  const updateCertificate = useUpdateCertificate()
  const deleteCertificate = useDeleteCertificate()
  const { toast } = useToast()

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingCertificate(null)
      setIsDrawerOpen(true)
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const certificates = useMemo(
    () => [...(certificatesData || [])].sort((a, b) => a.order_index - b.order_index),
    [certificatesData]
  )

  const counts = useMemo(() => {
    let participation = 0
    let recognition = 0
    for (const cert of certificates) {
      if ((cert.type || 'participation') === 'recognition') recognition += 1
      else participation += 1
    }
    return { all: certificates.length, participation, recognition }
  }, [certificates])

  const filteredCertificates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return certificates.filter((cert) => {
      const certType = cert.type || 'participation'
      if (activeTab !== 'all' && certType !== activeTab) return false
      if (!q) return true
      return (
        cert.title.toLowerCase().includes(q) ||
        cert.issuer.toLowerCase().includes(q) ||
        (cert.credential_id ?? '').toLowerCase().includes(q)
      )
    })
  }, [certificates, activeTab, searchTerm])

  const nextOrderIndex =
    certificates.length > 0 ? Math.max(...certificates.map((c) => c.order_index)) + 1 : 0

  const openCreate = () => {
    setEditingCertificate(null)
    setIsDrawerOpen(true)
  }

  const openEdit = (certificate: Certificate) => {
    setEditingCertificate(certificate)
    setIsDrawerOpen(true)
  }

  const closeDrawer = () => {
    setIsDrawerOpen(false)
    setEditingCertificate(null)
  }

  const handleSubmit = async (data: Omit<Certificate, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (editingCertificate) {
        await updateCertificate.mutateAsync({ id: editingCertificate.id, ...data })
        toast({ title: 'Certificate updated' })
      } else {
        await createCertificate.mutateAsync(data)
        toast({ title: 'Certificate added' })
      }
      closeDrawer()
    } catch {
      toast({
        title: 'Save failed',
        description: 'Could not save the certificate.',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteCertificate.mutateAsync(id)
      toast({ title: 'Certificate deleted' })
    } catch {
      toast({
        title: 'Delete failed',
        description: 'Could not delete the certificate.',
        variant: 'destructive',
      })
    }
  }

  if (isLoading && certificates.length === 0) {
    return <PageSkeleton variant="list" rows={5} />
  }

  const defaultNewType: 'participation' | 'recognition' =
    activeTab === 'recognition' ? 'recognition' : 'participation'

  return (
    <div className="space-y-5">
      <PageHeader
        title="Certificates"
        description="Participation and recognition credentials shown in the Certificates section"
        meta={<StatusBadge tone="neutral" label={`${certificates.length} total`} />}
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add certificate
          </Button>
        }
      />

      <FilterBar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search title, issuer, credential ID…"
        rightSlot={
          <div className="flex items-center gap-3">
            <span className="hidden tabular-nums sm:inline">
              {filteredCertificates.length} of {counts[activeTab]}
            </span>
            <div
              role="group"
              aria-label="View layout"
              className="inline-flex rounded-md border border-border bg-surface-inset p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                title="Grid view"
                className={cn(
                  'rounded-[4px] p-1.5 transition-colors',
                  viewMode === 'grid'
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                title="List view"
                className={cn(
                  'rounded-[4px] p-1.5 transition-colors',
                  viewMode === 'list'
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <LayoutList className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        }
      >
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as CertTab)}>
          <TabsList>
            <TabsTrigger value="all">
              All <span className="tabular-nums text-muted-foreground">({counts.all})</span>
            </TabsTrigger>
            <TabsTrigger value="participation">
              Participation{' '}
              <span className="tabular-nums text-muted-foreground">({counts.participation})</span>
            </TabsTrigger>
            <TabsTrigger value="recognition">
              Recognition{' '}
              <span className="tabular-nums text-muted-foreground">({counts.recognition})</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </FilterBar>

      <CertificateList
        certificates={filteredCertificates}
        viewMode={viewMode}
        showTypeBadge={activeTab === 'all'}
        hasSearch={searchTerm.trim() !== ''}
        onAdd={openCreate}
        onClearSearch={() => setSearchTerm('')}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      <EditorDrawer
        open={isDrawerOpen}
        onOpenChange={(open) => (open ? setIsDrawerOpen(true) : closeDrawer())}
        title={editingCertificate ? `Edit “${editingCertificate.title}”` : 'Add Certificate'}
        description={
          editingCertificate
            ? 'Update certificate details, imagery, or verification info.'
            : 'Add a participation or recognition certificate.'
        }
      >
        <CertificateForm
          certificate={editingCertificate}
          defaultType={defaultNewType}
          nextOrderIndex={nextOrderIndex}
          onSubmit={handleSubmit}
          onCancel={closeDrawer}
          isLoading={createCertificate.isLoading || updateCertificate.isLoading}
        />
      </EditorDrawer>
    </div>
  )
}
