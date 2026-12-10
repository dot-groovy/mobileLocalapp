export const AppColors = {
  primary: '#0891B2',
  primaryLight: '#22D3EE',
  primaryDark: '#0E7490',

  walking: '#10B981',
  driving: '#F59E0B',
  stationary: '#8B5CF6',
  transit: '#3B82F6',

  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',

  gray50: '#F8FAFC',
  gray100: '#F1F5F9',
  gray200: '#E2E8F0',
  gray300: '#CBD5E1',
  gray400: '#94A3B8',
  gray500: '#64748B',
  gray600: '#475569',
  gray700: '#334155',
  gray800: '#1E293B',
  gray900: '#0F172A',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

const tintColorLight = AppColors.primary;
const tintColorDark = AppColors.primaryLight;

export default {
  light: {
    text: AppColors.gray900,
    textSecondary: AppColors.gray500,
    background: '#FFFFFF',
    surface: AppColors.gray50,
    border: AppColors.gray200,
    tint: tintColorLight,
    tabIconDefault: AppColors.gray400,
    tabIconSelected: tintColorLight,
    card: '#FFFFFF',
    cardBorder: AppColors.gray100,
  },
  dark: {
    text: '#F1F5F9',
    textSecondary: '#94A3B8',
    background: '#030712',
    surface: '#0F172A',
    border: '#1E293B',
    tint: tintColorDark,
    tabIconDefault: '#475569',
    tabIconSelected: tintColorDark,
    card: '#0F172A',
    cardBorder: '#1E293B',
  },
};
