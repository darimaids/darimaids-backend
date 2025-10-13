import type { Request, Response, NextFunction } from "express";
import { User } from "../../user/model/user.model";
import Booking  from "../model/booking.model";
import InitializedBooking from "../model/initializedBooking.model";
import axios from "axios";


export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const { services, cleaners, date, time, duration, addon, specialInstructions, frequency, address, charge } = req.body;

    if (!services || !date || !time || !address || !charge) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: services, date, time, address, and charge are required.",
      });
    }

    const bookingReference = `booked-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const booking = await InitializedBooking.create({
      userId: user._id,
      services,
      cleaners: cleaners || [],
      date,
      time,
      duration: duration || null,
      addon: addon || null,
      bookingReference,
      specialInstructions: specialInstructions || null,
      frequency: frequency || "one-time",
      address,
      charge,
      status: "initialized",
    });

    const paystackUrl = "https://api.paystack.co/transaction/initialize";

    const paystackResponse = await axios.post(
        paystackUrl,
        {
            email: user.email,
            amount: booking.charge * 100,
            currency: "NGN",
            reference: booking.bookingReference
            // callback_url: `${process.env.FRONTEND_URL}/payment-success`,
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEYT}`,
                "Content-Type": "application/json",
            },
        }
    );
    
    if (paystackResponse.status === 200) {
      return res.status(201).json({
        success: true,
        message: "Payment initialized successfully",
        authorizationUrl: paystackResponse.data.data.authorization_url,
        payment: booking
      });  
    }else {
      return res.status(400).json({ success: false, message: "Payment initialization failed", error: paystackResponse.data.message });
    }      
  } catch (error) {
    return next(error);
  }
};


export const getBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookings = await Booking.find({ userId: user._id }).sort({ createdAt: -1 });
    if(bookings.length === 0) {
      return res.status(404).json({ success: false, message: "No bookings found" });
    }

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully.",
      data: bookings,
    })
  } catch (error) {
    return next(error);
  }
}

export const getBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookingId = req.query.id;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, message: "Forbidden: You can only view your own bookings." });
    }

    return res.status(200).json({
      success: true,
      message: "Booking retrieved successfully.",
      data: booking,
    })
      
  }catch (error) {
    return next(error);
  }
};



export const getPendingBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookings = await InitializedBooking.find({ userId: user._id }).sort({ createdAt: -1 });
    if(bookings.length === 0) {
      return res.status(404).json({ success: false, message: "No pending bookings found" });
    }

    return res.status(200).json({
      success: true,
      message: "Pending Bookings retrieved successfully.",
      data: bookings,
    })
  } catch (error) {
    return next(error);
  }
};

export const getPendingBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookingId = req.query.id;
    const booking = await InitializedBooking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, message: "Forbidden: You can only view your own bookings." });
    }
    return res.status(200).json({
      success: true,
      message: "Pending Booking retrieved successfully.",
      data: booking,
    })
  }catch (error) {
    return next(error);
  }
};



export const updateBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookingId = req.params.id;
    const booking = await InitializedBooking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, message: "Forbidden: You can only update your own bookings." });
    }
    const updateBooking = await InitializedBooking.findByIdAndUpdate(bookingId, req.body, { new: true });
    return res.status(200).json({
      success: true,
      message: "Booking updated successfully.",
      data: updateBooking,
    })
  }catch (error) {
    return next(error);
  }
};


export const deleteBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookingId = req.params.id;
    const booking = await InitializedBooking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, message: "Forbidden: You can only delete your own bookings." });
    }
    await InitializedBooking.findByIdAndDelete(bookingId);
    return res.status(200).json({
      success: true,
      message: "Booking deleted successfully.",
    })
  }catch (error) {
    return next(error);
  }
};


export const paymentForBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookingId = req.params.id;
    const booking = await InitializedBooking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ success: false, message: "Forbidden: You can only pay for your own bookings." });
    }

    const paystackUrl = "https://api.paystack.co/transaction/initialize";

    const paystackResponse = await axios.post(
        paystackUrl,
        {
            email: user.email,
            amount: booking.charge * 100,
            currency: "NGN",
            reference: booking.bookingReference
            // callback_url: `${process.env.FRONTEND_URL}/payment-success`,
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEYT}`,
                "Content-Type": "application/json",
            },
        }
    );
    
    if (paystackResponse.status === 200) {
      return res.status(201).json({
        success: true,
        message: "Payment initialized successfully",
        authorizationUrl: paystackResponse.data.data.authorization_url,
        payment: booking
      });  
    }else {
      return res.status(400).json({ success: false, message: "Payment initialization failed", error: paystackResponse.data.message });
    }      
    } catch (error) {
    next(error);
  }
};

export const webhookPaymentSuccess = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { event, data } = req.body;

    if (event !== "charge.success") {
      return res.status(200).json({ message: "Unhandled event" });
    }

    const { reference } = data;

    const transaction = await InitializedBooking.findOne({ bookingReference: reference });
    if (!transaction) {
      return res.status(200).json({
        success: false,
        message: "Booking not found",
      });
    }

      const existingTransaction = await Booking.findOne({ bookingReference: reference });
      if (existingTransaction) {
        return res.status(200).json({
          success: true,
          message: "Transaction already processed",
        });
      }

    const txnObject = (transaction as any).toObject ? (transaction as any).toObject() : (transaction as any);
    const { _id, __v, ...rest } = txnObject;
    const updateTransaction = await Booking.create({
      ...rest,
      status: "payment confirmed",
    });

    return res.status(200).json({
      success: true,
      message: "Transaction successful",
      data: updateTransaction,
    })
  } catch (error) {
    return next(error);
  }
};