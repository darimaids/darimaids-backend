import express from 'express';
import bodyParser from 'body-parser';
import { createBooking, getBookings, getBooking, updateBooking, deleteBooking, getPendingBooking,
    getPendingBookings, webhookPaymentSuccess, createBookingCheckout
 } from '../controller/booking.controller';
import limiter from '../../../middlewares/rateLimit';
import { isAuth } from '../../../middlewares/auth.middleware';
import { userCheckRole } from '../../../middlewares/checkRole.middleware';

const router = express.Router();


router.post('/webhook', bodyParser.raw({ type: "application/json" }), webhookPaymentSuccess );
router.post('/createBookingCheckout', createBookingCheckout);
// router.use(isAuth);
// router.use(userCheckRole(["customer"]));
router.post('/createBooking', createBooking);
router.get('/getBookings', limiter, getBookings);
router.get('/getBooking', limiter, getBooking);
router.patch('/update/:bookId', limiter, updateBooking);
router.delete('/delete/:bookId', limiter, deleteBooking);
router.get('/getAllpendingBookings', limiter, getPendingBookings);
router.get('/getPendingBooking', limiter, getPendingBooking);


export default router;
