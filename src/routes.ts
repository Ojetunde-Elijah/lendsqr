import { Router } from 'express';
import { UserController } from './controllers/user.controller';
import { WalletController } from './controllers/wallet.controller';
import { requireAuth } from './middlewares/auth.middleware';

const router = Router();

router.post('/users/register', UserController.register);
router.post('/users/login', UserController.login);

router.get('/wallets/balance', requireAuth, WalletController.getBalance);
router.post('/wallets/fund', requireAuth, WalletController.fund);
router.post('/wallets/transfer', requireAuth, WalletController.transfer);
router.post('/wallets/withdraw', requireAuth, WalletController.withdraw);

export default router;
