type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Jalankan pembaruan DOM lewat View Transitions API bawaan browser bila didukung
 * dan prefers-reduced-motion tidak aktif. Selalu interruptible tanpa memblokir input.
 */
export function withViewTransition(update: () => void): void {
  if (typeof document === 'undefined' || prefersReducedMotion()) {
    update()
    return
  }
  const doc = document as ViewTransitionDocument
  if (typeof doc.startViewTransition === 'function') {
    doc.startViewTransition(update)
    return
  }
  update()
}
