import express from 'express';
import { totalUsers, totalWorkers, totalRevenue, totalBookings, revenueGraphs, jobCleaningServiceGraphs,
    adminGetAllRecentBookings, adminGetAllCleaners, adminAssignedBookingToCleaner, adminGetAllBookings, adminGetBookingById,
    adminRegisterWorker, adminGetAllBanks, adminGetBankById
 } from '../controller/admin.controller';
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';
import { userCheckRole } from '../../../middlewares/checkRole.middleware';

const router = express.Router();

router.use(isAuth);
router.use(userCheckRole(['admin', 'superAdmin']));
router.use(limiter);
router.get('/total-users', totalUsers);
router.get('/total-workers', totalWorkers);
router.get('/total-revenue', totalRevenue);
router.get('/total-bookings', totalBookings);
router.get('/revenue-graphs', revenueGraphs);
router.get('/job-cleaning-service-graphs', jobCleaningServiceGraphs);
router.get('/all-recent-bookings', adminGetAllRecentBookings);
router.get('/all-cleaners', adminGetAllCleaners);
router.post('/assign-booking-to-cleaner', adminAssignedBookingToCleaner);
router.get('/all-bookings', adminGetAllBookings);
router.get('/booking', adminGetBookingById);
router.post('/adminRegisterWorker', adminRegisterWorker);
router.get('/all-banks', adminGetAllBanks);
router.get('/bank', adminGetBankById);


export default router;
