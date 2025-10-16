import express from 'express';
import bodyParser from 'body-parser';
import { webhookPaymentSuccess } from '../controller/booking.controller';
import { createBooking, getBookings, getBooking, updateBooking, deleteBooking, getPendingBooking,
    getPendingBookings, createBookingCheckout
 } from '../controller/booking.controller';
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';
import { userCheckRole } from '../../../middlewares/checkRole.middleware';

const router = express.Router();


router.post('/webhook', express.raw({ type: "application/json" }), webhookPaymentSuccess );

router.use(express.json());
router.use(express.urlencoded({ extended: true }));
router.post('/createBookingCheckout', createBookingCheckout);
router.post('/createBooking', createBooking);
router.get('/getBookings', limiter, getBookings);
router.get('/getBooking', limiter, getBooking);
router.patch('/update/:bookId', limiter, updateBooking);
router.delete('/delete/:bookId', limiter, deleteBooking);
router.get('/getAllpendingBookings', limiter, getPendingBookings);
router.get('/getPendingBooking', limiter, getPendingBooking);


export default router;
