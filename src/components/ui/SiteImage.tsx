import { useEffect, useState, type ImgHTMLAttributes } from 'react'
import { siteCopy } from '@/lib/siteImage'

/**
 * An <img> that shows the public site's small copy of a Convex image when there is one, and the
 * original from Convex otherwise (see src/lib/siteImage.ts).
 */
export const SiteImage = ({ src, onError, ...props }: ImgHTMLAttributes<HTMLImageElement> & { src?: string }) => {
  const copy = siteCopy(src)
  const [current, setCurrent] = useState(copy ?? src)
  useEffect(() => setCurrent(siteCopy(src) ?? src), [src])

  return (
    <img
      {...props}
      src={current}
      onError={(event) => {
        if (current !== src && src) setCurrent(src)
        else onError?.(event)
      }}
    />
  )
}
