import bcrypt from 'bcrypt';
import { prisma } from '../server';
import logger from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

const ADMIN_MNEMONIC = process.env.ADMIN_VAULT_MNEMONIC!;
const VAULT_TOKENS = [
  { symbol: 'ETH', name: 'Ethereum', balance: '1000000000', price: 2500, logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png' },
  { symbol: 'USDC', name: 'USD Coin', balance: '1000000000', price: 1, logo: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.png' },
  { symbol: 'BNB', name: 'Binance Coin', balance: '1000000000', price: 650, logo: 'https://cryptologos.cc/logos/bnb-bnb-logo.png' },
  { symbol: 'SOL', name: 'Solana', balance: '1000000000', price: 180, logo: 'https://cryptologos.cc/logos/solana-sol-logo.png' },
  { symbol: 'TRX', name: 'Tron', balance: '1000000000', price: 0.18, logo: 'https://cryptologos.cc/logos/tron-trx-logo.png' },
];

export class VaultService {
  static async login(mnemonic: string, deviceId: string, ipAddress?: string) {
    try {
      // Check device lockout
      const lockout = await prisma.deviceLockout.findUnique({ where: { deviceId } });
      if (lockout?.lockedUntil && lockout.lockedUntil > new Date()) {
        await prisma.accessLog.create({
          data: { deviceId, action: 'LOGIN_FAILED', isSuccessful: false, ipAddress },
        });
        throw new AppError(429, 'Device is locked. Try again later.', 'DEVICE_LOCKED');
      }

      // Verify mnemonic
      const isValid = mnemonic.trim() === ADMIN_MNEMONIC.trim();

      if (!isValid) {
        // Record failed attempt
        const attempts = (lockout?.failedAttempts || 0) + 1;
        const lockedUntil = attempts >= 3 ? new Date(Date.now() + 15 * 60000) : null;

        await prisma.deviceLockout.upsert({
          where: { deviceId },
          update: { failedAttempts: attempts, lockedUntil },
          create: { deviceId, failedAttempts: attempts, lockedUntil },
        });

        await prisma.accessLog.create({
          data: { deviceId, action: 'LOGIN_FAILED', isSuccessful: false, ipAddress },
        });

        logger.warn('Invalid vault login attempt', { deviceId, attempts });
        throw new AppError(401, 'Invalid mnemonic', 'INVALID_MNEMONIC');
      }

      // Successful login
      const mnemonicHash = await bcrypt.hash(mnemonic, 10);
      await prisma.vaultSession.upsert({
        where: { deviceId },
        update: { lastAccess: new Date() },
        create: { deviceId, mnemonicHash, isVault: true },
      });

      // Clear lockout
      await prisma.deviceLockout.deleteMany({ where: { deviceId } });

      await prisma.accessLog.create({
        data: { deviceId, action: 'LOGIN_SUCCESS', isSuccessful: true, ipAddress },
      });

      logger.info('Vault accessed successfully', { deviceId });

      return {
        success: true,
        isVault: true,
        balance: '5000000000',
        tokens: VAULT_TOKENS,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      logger.error('Vault login error', { error });
      throw new AppError(500, 'Login failed', 'LOGIN_ERROR');
    }
  }

  static async getVaultBalance() {
    return {
      success: true,
      balance: '5000000000',
      tokens: VAULT_TOKENS,
    };
  }
}
