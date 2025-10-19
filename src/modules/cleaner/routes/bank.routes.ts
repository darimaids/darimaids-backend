import express from 'express';
import { createBank, getBank, updateBank, deleteBank
 } from '../controller/bank.controller';
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';
import { userCheckRole } from '../../../middlewares/checkRole.middleware';

const router = express.Router();

router.use(isAuth);
router.use(userCheckRole(['worker']));
router.use(limiter);

router.post('/createBank', createBank);
router.get('/getBank', getBank);
router.put('/updateBank/:bankId', updateBank);
router.delete('/deleteBank', deleteBank);

export default router;

