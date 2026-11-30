/** Longest side, in pixels, that each kind of upload is shown at on the site (about twice its displayed size) */
const MAX_SIDE: Record<string, number> = {
  hero: 1000,
  profile: 1000,
  certificates: 1600,
  projects: 1400,
  tools: 256,
}
const DEFAULT_MAX_SIDE = 1200

/**
 * Shrinks a photo before it is uploaded: resized to the size it's shown at and saved as WebP. Every
 * visitor downloads these files, and full-size camera photos and PNGs were using up the Convex plan.
 * SVGs, GIFs (which may be animated) and files that don't get smaller are uploaded as they are.
 */
export async function compressImage(file: File, folder: string): Promise<File> {
  if (!/^image\/(png|jpe?g|webp|bmp|avif)$/i.test(file.type)) return file

  const maxSide = MAX_SIDE[folder] ?? DEFAULT_MAX_SIDE
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return file
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.82))
    // Browsers that can't encode WebP hand back a PNG instead; keep the original then
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file

    const name = file.name.replace(/\.[^.]+$/, '') + '.webp'
    return new File([blob], name, { type: 'image/webp' })
  } catch {
    return file
  }
}
