import { Platform } from 'react-native';
// Heartbound design tokens, taken from the Figma variables (hb-*) and text styles.

export const colors = {
  canvas: '#19191b',
  black: '#09090b',
  line: '#36363d',
  muted: '#77777e',
  white: '#ffffff',
  paper: '#fbfaf7',
  pale: '#efeefc',
  yellow: '#fef08a',
  lavender: '#98a3f3',
  coral: '#fb7185',
  disabled: '#e5e5e8',
  disabledText: '#8e8e96',
  /** Light rule for form controls (inputs, choices, menu rows). Ink outlines are for buttons only. */
  field: '#d4d4d8',
  navInactive: '#d4d4d8',
  /** Profile edits: darker subtitle/bio and the red location accent. */
  subtitle: '#3f3f46',
  locationPin: '#e11d48',
} as const;

export const space = { 4: 4, 8: 8, 12: 12, 16: 16, 24: 24, 32: 32 } as const;

export const radius = { 12: 12, 20: 20, 24: 24, 28: 28, pill: 999 } as const;

// On the web, each family gets a fallback stack, so a viewer that blocks the
// bundled fonts shows a clean sans (and an italic serif for the logo), never Times.
const SANS = Platform.OS === 'web' ? ', "DM Sans", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif' : '';
const SERIF = Platform.OS === 'web' ? ', Fraunces, Georgia, "Times New Roman", serif' : '';

export const fonts = {
  regular: 'DMSans_400Regular' + SANS,
  medium: 'DMSans_500Medium' + SANS,
  bold: 'DMSans_700Bold' + SANS,
  extraBold: 'DMSans_800ExtraBold' + SANS,
  brand: 'Fraunces_900Black_Italic' + SERIF,
};

// Text styles from the "Heartbound/Mobile/*" styles in the file.
export const type = {
  brand: { fontFamily: fonts.brand, fontSize: 30, lineHeight: 34 },
  title: { fontFamily: fonts.extraBold, fontSize: 30, lineHeight: 36 },
  name: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28 },
  subheading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  label: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 20 },
  labelSmall: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18 },
  caption: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14 },
} as const;

/** Hard offset shadow ("Heartbound/Hard offset · 4px"). */
export const SHADOW_OFFSET = 4;
