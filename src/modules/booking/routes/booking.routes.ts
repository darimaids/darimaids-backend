import express from 'express';
import { createBooking, getBookings, getBooking, updateBooking, deleteBooking, getPendingBooking,
    getPendingBookings, createBookingCheckout, confirmBooking, createBookingPayment
 } from '../controller/booking.controller';
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';
import { userCheckRole } from '../../../middlewares/checkRole.middleware';

const router = express.Router();

router.post('/createBookingCheckout', createBookingCheckout);
router.post('/createBooking', createBooking);
router.get('/getBookings', limiter, getBookings);
router.get('/getBooking', limiter, getBooking);
router.patch('/update/:bookingId', limiter, updateBooking);
router.delete('/delete', limiter, deleteBooking);
router.get('/getAllpendingBookings', limiter, getPendingBookings);
router.get('/getPendingBooking', limiter, getPendingBooking);
router.get('/confirmBooking/:bookingId', limiter, confirmBooking);
router.post('/createBookingPayment', limiter, createBookingPayment);


export default router;
