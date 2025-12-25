// Clean, minimal color palette
export const Colors = {
  // Primary - Soft indigo
  primary: '#5C6BC0',
  primaryLight: '#E8EAF6',
  primaryDark: '#3949AB',

  // Accent
  accent: '#26A69A',
  accentLight: '#E0F2F1',

  // Backgrounds
  background: '#FAFBFC',
  surface: '#FFFFFF',

  // Text
  text: '#1A1D21',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',

  // Neutrals
  white: '#FFFFFF',
  black: '#1A1D21',
  gray: '#6B7280',
  grayLight: '#E5E7EB',
  grayDark: '#374151',
  border: '#E5E7EB',

  // Semantic
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',

  // Category colors - softer, more elegant palette
  categories: {
    Food: { bg: '#FEF2F2', icon: '#EF4444', color: '#EF4444' },
    Transport: { bg: '#ECFDF5', icon: '#10B981', color: '#10B981' },
    Shopping: { bg: '#EEF2FF', icon: '#6366F1', color: '#6366F1' },
    Entertainment: { bg: '#FDF4FF', icon: '#D946EF', color: '#D946EF' },
    Bills: { bg: '#FEF3C7', icon: '#F59E0B', color: '#F59E0B' },
    Health: { bg: '#ECFEFF', icon: '#06B6D4', color: '#06B6D4' },
    Education: { bg: '#F5F3FF', icon: '#8B5CF6', color: '#8B5CF6' },
    Other: { bg: '#F3F4F6', icon: '#6B7280', color: '#6B7280' }
  }
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48
};

export const FontSizes = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 22,
  xxl: 28,
  display: 34
};

export const BorderRadius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 9999
};

// Font family constants for Poppins
export const Fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semiBold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  light: 'Poppins_300Light'
};

// Shadow presets
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6
  }
};
