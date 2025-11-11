// API Configuration
export const API_URL = __DEV__
  ? 'http://localhost:3000/api/v1'
  : 'https://api.bios.app/api/v1';

// App Configuration
export const APP_NAME = 'Bios';
export const CONTENT_INJECT_INTERVAL = 5; // Inject content every 5 videos

// Colors
export const COLORS = {
  primary: '#6B46C1', // Purple
  secondary: '#9F7AEA',
  background: '#FFFFFF',
  surface: '#F7FAFC',
  text: '#1A202C',
  textSecondary: '#718096',
  border: '#E2E8F0',
  error: '#E53E3E',
  success: '#38A169',
  like: '#E53E3E',
  white: '#FFFFFF',
  black: '#000000',
};

// Sizes
export const SIZES = {
  padding: 16,
  radius: 12,
};
