import express from 'express';
import { cleanerGetAllAssignedBookings, cleanerAcceptBooking, cleanerGetBookingById,
 } from '../controller/cleaner.controller';
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';
import { userCheckRole } from '../../../middlewares/checkRole.middleware';

const router = express.Router();


router.use(express.json());
router.use(express.urlencoded({ extended: true })); 

router.use(isAuth);
router.use(userCheckRole(['worker']));
router.use(limiter);
router.get('/getAllAssignedBookings', cleanerGetAllAssignedBookings);
router.patch('/acceptOrRejectBookings', cleanerAcceptBooking);
router.get('/getBookingById', cleanerGetBookingById);

export default router;