import { afterEach, beforeEach } from 'vitest'

// jsdom tidak punya tata letak, jadi lebar layar disimulasikan lewat matchMedia.
export function useViewport(width: number) {
  const original = window.matchMedia
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => {
        const min = /min-width:\s*(\d+)px/.exec(query)
        const max = /max-width:\s*(\d+)px/.exec(query)
        const matches =
          (!min || width >= Number(min[1])) &&
          (!max || width <= Number(max[1])) &&
          !/prefers-reduced-motion/.test(query)
        return {
          matches,
          media: query,
          onchange: null,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        }
      },
    })
  })
  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: original,
    })
  })
}
