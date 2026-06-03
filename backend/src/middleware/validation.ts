import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

export const validateVaultLogin = [
  body('mnemonic')
    .trim()
    .notEmpty()
    .withMessage('Mnemonic is required')
    .matches(/^[a-z\s]+$/i)
    .withMessage('Invalid mnemonic format')
    .custom((value) => {
      const words = value.trim().split(/\s+/).filter((w) => w);
      if (![12, 24].includes(words.length)) {
        throw new Error('Mnemonic must be 12 or 24 words');
      }
      return true;
    }),
  body('deviceId')
    .trim()
    .notEmpty()
    .withMessage('Device ID is required')
    .isLength({ min: 10 })
    .withMessage('Device ID must be at least 10 characters'),
];

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map((e) => ({
        field: (e as any).path,
        message: e.msg,
      })),
    });
  }
  next();
};
