import express from 'express';
import { registerCustomer, registerWorker, login, userViewProfile, userUpdateProfile, emailVerification,
 userUpdatePassword, userUploadImage, forgotPassword, resetPassword,
 } from '../controller/user.controller';
const { imageUpload, imageKitUpload} = require('../../../utils/imagekit');
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';

const router = express.Router();

router.post('/register-customer', registerCustomer);
router.post('/register-worker', imageUpload, imageKitUpload, registerWorker);
router.post('/login', limiter, login);
router.get('/view-profile', isAuth, userViewProfile);
router.put('/update-profile', isAuth, userUpdateProfile);
router.put('/update-password', isAuth, userUpdatePassword);
router.put('/upload-image', isAuth, imageUpload, imageKitUpload, userUploadImage);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/email-verification', emailVerification);



export default router;