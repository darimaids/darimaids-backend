import express from 'express';
import { cleanerGetAllAssignedBookings, cleanerAcceptBooking, cleanerGetBookingById, completedCleaningService,
 } from '../controller/cleaner.controller';
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';
import { userCheckRole } from '../../../middlewares/checkRole.middleware';

const router = express.Router();

router.use(isAuth);
router.use(userCheckRole(['worker']));
router.use(limiter);
router.get('/getAllAssignedBookings', cleanerGetAllAssignedBookings);
router.patch('/acceptOrRejectBookings', cleanerAcceptBooking);
router.get('/getBookingById', cleanerGetBookingById);
router.patch('/completedCleaningService', completedCleaningService);

export default router;