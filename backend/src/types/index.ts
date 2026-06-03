export interface VaultLoginRequest {
  mnemonic: string;
  deviceId: string;
}

export interface VaultLoginResponse {
  success: boolean;
  isVault: boolean;
  balance?: string;
  tokens?: TokenInfo[];
  accessToken?: string;
  error?: string;
}

export interface TokenInfo {
  symbol: string;
  name: string;
  logo: string;
  balance: string;
  price: number;
  chain: string;
  decimals: number;
}

export interface ChainInfo {
  id: string;
  name: string;
  rpcUrl: string;
  explorer: string;
  currency: string;
  logo: string;
}

export interface ErrorResponse {
  success: false;
  error: string;
  code?: string;
}
