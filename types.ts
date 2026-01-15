
export interface VaultItem {
  id: string;
  type: 'image' | 'video' | 'audio' | 'note';
  url: string; // For notes, this contains stringified { title, content }
  timestamp: number;
}

export enum VaultType {
  REAL = 'REAL',
  FAKE = 'FAKE'
}

export enum AppState {
  TORCH = 'TORCH',
  VAULT_SETUP = 'VAULT_SETUP',
  VAULT_LOGIN = 'VAULT_LOGIN',
  VAULT_GALLERY = 'VAULT_GALLERY',
  VAULT_SETTINGS = 'VAULT_SETTINGS'
}

export interface VaultConfig {
  real: string;
  fake: string;
  recoveryQuestion: string;
  recoveryAnswer: string;
  isConfigured: boolean;
  useBiometrics?: boolean;
  vaultPath?: string;
}
