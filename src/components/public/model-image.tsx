import { cn } from '@/lib/utils'
import { getBrandStyle } from '@/lib/catalogo-utils'

type Props = {
  src: string | null
  alt: string
  className?: string
  /** Brand + model shown on the designed fallback when there's no photo yet. */
  marca?: string
  modelo?: string
  /** Smaller type for thumbnails / compact cards. */
  compact?: boolean
}

/**
 * Real photo when available; otherwise a finished-looking branded panel
 * (brand gradient + model name + car silhouette) so the page never shows
 * an empty grey "foto pendiente" box.
 */
export default function ModelImage({ src, alt, className, marca, modelo, compact }: Props) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={cn('w-full h-full object-cover', className)} />
    )
  }

  const style = getBrandStyle(marca ?? '')
  return (
    <div
      role='img'
      aria-label={alt}
      className={cn('relative w-full h-full overflow-hidden bg-gradient-to-br text-white', style.gradient, className)}>
      {/* soft light + floor */}
      <div className='absolute -top-1/3 -right-1/4 w-3/4 aspect-square rounded-full bg-white/10 blur-2xl' />
      <div className='absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent' />

      {/* car silhouette */}
      <svg
        viewBox='0 0 240 90'
        className='absolute left-1/2 -translate-x-1/2 bottom-[12%] w-[72%] text-white/20'
        fill='currentColor'
        aria-hidden>
        <path d='M18 62c0-6 3-10 9-12l30-9 24-17c5-3 10-5 16-5h52c7 0 13 2 18 7l17 16 26 4c8 1 12 6 12 13v8c0 3-2 5-5 5h-14a20 20 0 0 0-39 0H77a20 20 0 0 0-39 0H23c-3 0-5-2-5-5v-5Zm76-36-17 14h50V22H104c-4 0-7 1-10 4Zm41-4v18h47l-13-12c-3-4-7-6-12-6h-22Z' />
        <circle cx='57' cy='72' r='14' />
        <circle cx='184' cy='72' r='14' />
      </svg>

      <div className={cn('absolute left-0 top-0 p-5', compact && 'p-3.5')}>
        {marca && <div className={cn('uppercase tracking-[0.2em] font-semibold', style.text, compact ? 'text-[10px]' : 'text-[12px]')}>{marca}</div>}
        {modelo && <div className={cn('font-display font-extrabold leading-tight mt-0.5', compact ? 'text-[16px]' : 'text-[24px] sm:text-[28px]')}>{modelo}</div>}
      </div>
    </div>
  )
}
