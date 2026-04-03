/**
 * Kabale University Official Colors
 * Blue, Yellow, Black, Green, White
 */

export const KABALE_UNIVERSITY_COLORS = {
  // Primary Brand Colors
  blue: '#0066CC',      // Primary Blue
  yellow: '#FFCC00',    // Brand Yellow
  black: '#000000',     // Black
  green: '#009B3A',     // Brand Green
  white: '#FFFFFF',     // White

  // Shades and Variants
  blue_light: '#E6F2FF',
  blue_dark: '#004999',
  
  yellow_light: '#FFEB99',
  yellow_dark: '#CC9900',
  
  green_light: '#99E6C3',
  green_dark: '#007A2E',
} as const;

// Color palette for Tailwind CSS usage
export const COLOR_PALETTE = {
  primary: KABALE_UNIVERSITY_COLORS.blue,
  secondary: KABALE_UNIVERSITY_COLORS.yellow,
  accent: KABALE_UNIVERSITY_COLORS.green,
  dark: KABALE_UNIVERSITY_COLORS.black,
  light: KABALE_UNIVERSITY_COLORS.white,
} as const;

// Theme configuration for components
export const COLOR_SCHEME = {
  button: {
    primary: KABALE_UNIVERSITY_COLORS.blue,
    secondary: KABALE_UNIVERSITY_COLORS.yellow,
    success: KABALE_UNIVERSITY_COLORS.green,
  },
  alert: {
    success: KABALE_UNIVERSITY_COLORS.green,
    warning: KABALE_UNIVERSITY_COLORS.yellow,
    error: '#DC2626',
    info: KABALE_UNIVERSITY_COLORS.blue,
  },
  badge: {
    active: KABALE_UNIVERSITY_COLORS.green,
    inactive: '#9CA3AF',
    pending: KABALE_UNIVERSITY_COLORS.yellow,
  },
  border: {
    primary: KABALE_UNIVERSITY_COLORS.blue,
    secondary: KABALE_UNIVERSITY_COLORS.black,
  },
} as const;
