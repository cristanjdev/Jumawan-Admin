import { cn } from '@/lib/utils'

interface PageSkeletonProps {
  variant?: 'list' | 'grid' | 'dashboard' | 'settings' | 'inbox'
  rows?: number
}

function Pulse({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-md bg-muted/70', className)} />
}

export function PageSkeleton({ variant = 'list', rows = 4 }: PageSkeletonProps) {
  return (
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="flex items-end justify-between">
        <div className="space-y-2">
          <Pulse className="h-6 w-40" />
          <Pulse className="h-4 w-64" />
        </div>
        <Pulse className="h-9 w-28" />
      </div>

      {variant === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-card p-5 space-y-2">
                <Pulse className="h-3.5 w-20" />
                <Pulse className="h-7 w-12" />
                <Pulse className="h-3 w-28" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-5 space-y-4">
                <Pulse className="h-5 w-32" />
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((__, j) => (
                    <Pulse key={j} className="h-16 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {variant === 'list' && (
        <div className="space-y-2.5">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-stretch"
            >
              <Pulse className="aspect-[16/10] w-full shrink-0 sm:aspect-auto sm:w-36 sm:min-h-[84px] sm:self-stretch" />
              <div className="flex flex-1 flex-col justify-center space-y-2">
                <Pulse className="h-4 w-48" />
                <Pulse className="h-3.5 w-80 max-w-full" />
                <div className="flex gap-1.5">
                  <Pulse className="h-5 w-14" />
                  <Pulse className="h-5 w-16" />
                </div>
              </div>
              <Pulse className="h-8 w-16 shrink-0 self-end sm:self-start" />
            </div>
          ))}
        </div>
      )}

      {variant === 'grid' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border bg-card p-3.5 space-y-3">
              <div className="flex items-center gap-3">
                <Pulse className="h-10 w-10 shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <Pulse className="h-3.5 w-20" />
                  <Pulse className="h-3 w-14" />
                </div>
              </div>
              <Pulse className="h-6 w-full" />
            </div>
          ))}
        </div>
      )}

      {variant === 'settings' && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <Pulse className="h-52 w-full rounded-lg" />
            <Pulse className="h-52 w-full rounded-lg" />
          </div>
          <Pulse className="h-56 w-full rounded-lg" />
        </div>
      )}

      {variant === 'inbox' && (
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Pulse key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
          <Pulse className="h-[420px] w-full rounded-lg" />
        </div>
      )}
    </div>
  )
}
