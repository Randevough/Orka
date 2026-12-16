export const organizations = {
  bem: {
    name: 'BEM Contoh',
    initials: 'BM',
    color: 'blue',
    logo: '/logos/google.svg',
    brand: 'Google',
  },
  hima: {
    name: 'Hima A Contoh',
    initials: 'HA',
    color: 'violet',
    logo: '/logos/slack.svg',
    brand: 'Slack',
  },
  himab: {
    name: 'Hima B Contoh',
    initials: 'HB',
    color: 'rose',
    logo: '/logos/figma.svg',
    brand: 'Figma',
  },
  sport: {
    name: 'UKM Olahraga Contoh',
    initials: 'OR',
    color: 'ochre',
    logo: '/logos/discord.svg',
    brand: 'Discord',
  },
  art: {
    name: 'UKM Seni Contoh',
    initials: 'SN',
    color: 'teal',
    logo: '/logos/github.svg',
    brand: 'GitHub',
  },
} as const

export type OrgId = keyof typeof organizations

export const eventOrganizations: Record<string, OrgId[]> = {
  'BEM Contoh': ['bem'],
  'Hima A Contoh': ['hima'],
  'Hima B Contoh': ['himab'],
  'UKM Seni Contoh': ['art'],
  'UKM Olahraga Contoh': ['sport'],
  'Hima A Contoh + UKM Seni Contoh': ['hima', 'art'],
  'BEM Contoh + Hima A Contoh': ['bem', 'hima'],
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
