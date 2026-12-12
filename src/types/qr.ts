export type ScreenId =
  | 'splash'
  | 'auth'
  | 'home'
  | 'scanner'
  | 'barcode'
  | 'generator'
  | 'upi'
  | 'business'
  | 'history'
  | 'customize'
  | 'downloads'
  | 'profile'
  | 'settings'
  | 'privacy'
  | 'admin';

export type LanguageCode = 'en' | 'hi' | 'mr' | 'es' | 'fr';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
  role: 'user' | 'admin';
  plan: 'free' | 'premium' | 'business';
  language: LanguageCode;
  isActive: boolean;
  createdAt: string;
  lastActiveAt: string;
}

export interface ScanRecord {
  id: number | string;
  rawValue: string;
  format: string;
  category: string;
  securityStatus: 'safe' | 'warning' | 'danger';
  securityNotes: string;
  source: 'camera' | 'gallery';
  createdAt: string;
}

export interface GeneratedQrRecord {
  id: number | string;
  title: string;
  qrType: string;
  payload: string;
  fgColor: string;
  bgColor: string;
  hasLogo: boolean;
  resolution: number;
  downloadFormat: string;
  createdAt: string;
}

export interface QrTemplate {
  id: number;
  name: string;
  category: string;
  fgColor: string;
  bgColor: string;
  description: string;
  isPremium: boolean;
  isActive: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  language: LanguageCode;
  beepOnScan: boolean;
  vibrateOnScan: boolean;
  autoSaveHistory: boolean;
  strictSecurityShield: boolean;
}

export interface QrCustomizationState {
  title: string;
  qrType: string;
  payload: string;
  fgColor: string;
  bgColor: string;
  logoDataUrl: string | null;
  logoPreset: 'none' | 'shield' | 'rupee' | 'store' | 'wifi';
  resolution: number;
}
