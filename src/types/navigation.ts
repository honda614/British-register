export type SectionId =
  | 'home'
  | 'informal'
  | 'formal'
  | 'compare'
  | 'listening'
  | 'exercises'
  | 'speaking';

export interface NavItem {
  id: SectionId;
  shortLabel: string;
  fullLabel: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', shortLabel: 'Home', fullLabel: 'Home' },
  { id: 'informal', shortLabel: 'Informal', fullLabel: 'Informal English' },
  { id: 'formal', shortLabel: 'Formal', fullLabel: 'Formal English' },
  { id: 'compare', shortLabel: 'Compare', fullLabel: 'Compare' },
  { id: 'listening', shortLabel: 'Listening', fullLabel: 'Listening Practice' },
  { id: 'exercises', shortLabel: 'Exercises', fullLabel: 'Exercises' },
  { id: 'speaking', shortLabel: 'Speaking', fullLabel: 'Speaking Practice' },
];
