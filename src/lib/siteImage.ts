/**
 * The public site keeps a small WebP copy of every image it shows, at /content/<storage id>.webp
 * (made by the site's snapshot step on each build). Showing that copy here instead of the original
 * from Convex keeps the admin off the Convex free plan's 1 GB/month file bandwidth.
 *
 * Images the site doesn't have yet (uploaded but not published, or not shown on the site) fall back
 * to Convex: the site answers a missing file with its HTML page, which fails to load as an image.
 */
export const PUBLIC_SITE_URL = (import.meta.env.VITE_PUBLIC_SITE_URL || 'https://www.cjjumawan.com').replace(/\/+$/, '')

/** The site's copy of a Convex-stored image, or undefined for anything else (data: and blob: previews, other links) */
export function siteCopy(url: string | undefined | null): string | undefined {
  const id = /[?&]storageId=([a-z0-9]+)/i.exec(url ?? '')?.[1]
  return id ? `${PUBLIC_SITE_URL}/content/${id}.webp` : undefined
}
