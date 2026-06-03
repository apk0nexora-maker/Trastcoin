import { Router } from 'express';
import { validateVaultLogin, handleValidationErrors } from '../middleware/validation';
import { VaultService } from '../services/vaultService';
import { AppError, errorHandler } from '../middleware/errorHandler';

const router = Router();

router.post(
  '/login',
  validateVaultLogin,
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const { mnemonic, deviceId } = req.body;
      const ipAddress = req.ip || 'unknown';

      const result = await VaultService.login(mnemonic, deviceId, ipAddress);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

router.get('/balance', async (req, res, next) => {
  try {
    const result = await VaultService.getVaultBalance();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
