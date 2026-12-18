export const organizations = {
  bem: {
    name: 'BEM',
    initials: 'BM',
    color: 'blue',
  },
  hima: {
    name: 'Hima A',
    initials: 'HA',
    color: 'violet',
  },
  himab: {
    name: 'Hima B',
    initials: 'HB',
    color: 'rose',
  },
  sport: {
    name: 'UKM Olahraga',
    initials: 'OR',
    color: 'ochre',
  },
  art: {
    name: 'UKM Seni',
    initials: 'SN',
    color: 'teal',
  },
} as const

export type OrgId = keyof typeof organizations

export const eventOrganizations: Record<string, OrgId[]> = {
  BEM: ['bem'],
  'Hima A': ['hima'],
  'Hima B': ['himab'],
  'UKM Seni': ['art'],
  'UKM Olahraga': ['sport'],
  'Hima A + UKM Seni': ['hima', 'art'],
  'BEM + Hima A': ['bem', 'hima'],
}

export const monthOrganizations: OrgId[][] = [
  ['bem', 'hima', 'art'],
  ['bem', 'hima', 'himab', 'sport', 'art'],
  ['bem', 'himab', 'art'],
  ['bem'],
  [],
  ['hima', 'art'],
  ['bem', 'hima', 'art'],
  ['bem', 'hima', 'art'],
  ['art'],
  ['bem', 'hima'],
  [],
  ['bem'],
]

export const filteredMonthOrganizations: OrgId[][] = [
  ['hima'],
  ['hima', 'art'],
  [],
  [],
  [],
  ['hima'],
  ['hima'],
  ['bem', 'hima'],
  [],
  ['hima'],
  [],
  [],
]
