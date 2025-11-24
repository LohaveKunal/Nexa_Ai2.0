
export type UserRole = 'admin' | 'user';

export type Theme = 'neon' | 'blue' | 'purple' | 'white';

export interface UserProfile {
  name: string;
  mobile: string;
  role: UserRole;
}

export interface Message {
  id: string;
  sender: 'user' | 'nexa';
  text: string;
  timestamp: number;
  isTyping?: boolean; // For typewriter effect tracking
}

export interface AppSettings {
  introText: string;
  animationsEnabled: boolean;
  hudRotationSpeed: number;
  ttsSpeed: number;
  ttsPitch: number;
  userPassword: string; // Only for admin in this context or legacy
  theme: Theme;
}

export interface HudState {
  status: 'idle' | 'listening' | 'thinking' | 'speaking';
}

export type LoginStatus = 'idle' | 'success' | 'denied';
