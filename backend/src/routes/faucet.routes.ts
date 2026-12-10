
import { Router } from 'express';

const router = Router();

router.post('/request', (_req, res) => {
  return res.status(403).json({
    success: false,
    message: 'Faucet is disabled in Demo Mode.'
  });
});

export default router;
