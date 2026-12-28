// The only place colour codes are allowed. Contrast limits are in docs/DESIGN.md.
export const colors = {
  tealDark: '#0B4F5C',
  teal: '#0F7C86',
  bg: '#E8F3F1',
  surface: '#FFFFFF',
  coral: '#D9533F',
  coralDark: '#B23A28',
  amber: '#E3A72F',
  ink: '#12262B',
} as const;

export type ColorName = keyof typeof colors;
