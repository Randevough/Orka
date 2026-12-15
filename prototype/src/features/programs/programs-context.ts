import { useOutletContext } from 'react-router'

export type ProgramsOutletContext = {
  filter: string
  setFilter: (next: string) => void
  lastMonthIndex: number
  setLastMonthIndex: (index: number) => void
  devMode: boolean
}

export function useProgramsOutlet(): ProgramsOutletContext {
  return useOutletContext<ProgramsOutletContext>()
}
