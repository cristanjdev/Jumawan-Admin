import { useEffect, useState, type ReactNode } from 'react'
import { ImageOff } from 'lucide-react'
import { siteCopy } from '@/lib/siteImage'
import { cn } from '@/lib/utils'

interface MediaThumbnailProps {
  src?: string | null
  alt: string
  className?: string
  imgClassName?: string
  fallbackIcon?: ReactNode
  fit?: 'cover' | 'contain'
}

/**
 * Unified thumbnail viewer that prefers the public site's cached WebP copy (keeping off Convex
 * file bandwidth) and falls back cleanly to the Convex original, then to a monochrome icon.
 */
export function MediaThumbnail({
  src,
  alt,
  className,
  imgClassName,
  fallbackIcon,
  fit = 'cover',
}: MediaThumbnailProps) {
  const [current, setCurrent] = useState<string | undefined>(() => (src ? siteCopy(src) ?? src : undefined))
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(!src)

  useEffect(() => {
    if (!src) {
      setCurrent(undefined)
      setFailed(true)
      setLoaded(false)
      return
    }
    setCurrent(siteCopy(src) ?? src)
    setFailed(false)
    setLoaded(false)
  }, [src])

  const handleError = () => {
    if (src && current && current !== src) {
      setCurrent(src)
      return
    }
    setFailed(true)
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md border border-border bg-surface-inset shrink-0',
        className
      )}
    >
      {failed || !current ? (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/70">
          {fallbackIcon ?? <ImageOff className="h-4 w-4" />}
        </div>
      ) : (
        <>
          {!loaded && <div className="absolute inset-0 animate-pulse bg-muted/60" />}
          <img
            src={current}
            alt={alt}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={handleError}
            className={cn(
              'absolute inset-0 h-full w-full transition-opacity duration-200',
              fit === 'contain' ? 'object-contain p-1.5' : 'object-cover object-center',
              loaded ? 'opacity-100' : 'opacity-0',
              imgClassName
            )}
          />
        </>
      )}
    </div>
  )
}
