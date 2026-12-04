import { cn } from '@/lib/utils'

interface BrandLogoProps {
  className?: string
  alt?: string
}

/**
 * Official CJ brand mark mirrored from the public portfolio.
 * Both variants are rendered so the `dark` class on <html> swaps marks on first paint with zero flash.
 */
export function BrandLogo({ className, alt = 'CJ logo' }: BrandLogoProps) {
  const shared = {
    draggable: false,
    loading: 'lazy' as const,
    decoding: 'async' as const,
    width: 616,
    height: 606,
  }

  return (
    <>
      <img
        {...shared}
        src="/cj-logo-skyblue.svg"
        alt={alt}
        className={cn('w-auto select-none object-contain', className, 'dark:hidden')}
      />
      <img
        {...shared}
        src="/cj-logo-white.svg"
        alt={alt}
        className={cn('w-auto select-none object-contain', className, 'hidden dark:block')}
      />
    </>
  )
}
