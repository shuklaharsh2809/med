export type TextSize = 'normal' | 'large' | 'xlarge';

export const textScale: Record<TextSize, number> = { normal: 1, large: 1.2, xlarge: 1.4 };

// 18 is the smallest size allowed. Line heights leave room for Hindi marks.
export const textStyles = {
  label: { fontSize: 18, lineHeight: 27, fontWeight: '600' },
  body: { fontSize: 20, lineHeight: 30, fontWeight: '400' },
  strong: { fontSize: 20, lineHeight: 30, fontWeight: '700' },
  heading: { fontSize: 26, lineHeight: 39, fontWeight: '700' },
  time: { fontSize: 32, lineHeight: 46, fontWeight: '700' },
} as const;

export type TextVariant = keyof typeof textStyles;

export const spacing = { small: 8, medium: 12, large: 16, xlarge: 24 } as const;
export const radius = { card: 16, button: 14 } as const;
export const minButtonHeight = 60;
