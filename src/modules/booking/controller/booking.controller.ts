import type { Request, Response, NextFunction } from "express";
import { User } from "../../user/model/user.model";
import Booking  from "../model/booking.model";
import InitializedBooking from "../model/initializedBooking.model";
import axios from "axios";
import Stripe from "stripe";
import crypto from "crypto";
import bcrypt from "bcryptjs";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
const YOUR_DOMAIN = process.env.CLIENT_URL || "http://localhost:3000";



export const createBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      fullName,
      email,
      phoneNumber,
      province,
      zipCode,
      services,
      cleaners,
      date,
      time,
      duration,
      addon,
      specialInstructions,
      frequency,
      address,
      charge,
    } = req.body;

    if (!services || !date || !time || !address || !charge) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: services, date, time, address, and charge are required.",
      });
    }

    if (!fullName || !email || !address || !phoneNumber || !province || !zipCode) {
      return res.status(400).json({
        message: "Please fill in all required fields (fullName, email, address, phoneNumber, province, zipCode).",
      });
    }

    if (!email.includes("@")) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    // 🔹 Check if user already exists
    let user = await User.findOne({ email });

    // 🔹 If not, create new user automatically
    if (!user) {
      const password = crypto.randomBytes(4).toString("hex");
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user = await User.create({
        fullName,
        email,
        password: hashedPassword,
        address,
        phoneNumber,
        province,
        zipCode,
        role: "customer",
      });
    }
    user.password = undefined as unknown as string;
    user.workExperience = undefined as unknown as any;

    const bookingReference = `darimaid-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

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

    return res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      data: { user, booking },
    });
  } catch (error) {
    next(error);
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



// Raw body middleware setup (important for Stripe)
// export const webhookPaymentSuccess = async (req: Request, res: Response, next: NextFunction) => {
//   const sig = req.headers["stripe-signature"];
//   let event: Stripe.Event;
//   console.log(event as any) 

//   try {
//     const rawBody = (req as any).body instanceof Buffer ? (req as any).body : (req as any).rawBody;
//     if (!rawBody) {
//       throw new Error("No raw body found — check your middleware order.");
//     }
//     // ⚠️ Verify event came from Stripe
//     event = stripe.webhooks.constructEvent(
//       rawBody,
//       sig as string,
//       process.env.STRIPE_WEBHOOK_SECRET as string
//     );
//   } catch (err: any) {
//     console.error("⚠️ Webhook signature verification failed:", err.message);
//     return res.status(400).send(`Webhook Error: ${err.message}`);
//   }

//   try {
//     if (event.type === "checkout.session.completed") {
//       const session = event.data.object as Stripe.Checkout.Session;

//       // Retrieve your metadata (reference or booking ID)
//       const reference = session.metadata?.reference;
//       if (!reference) {
//         return res.status(400).json({ message: "Missing booking reference" });
//       }

//       const transaction = await InitializedBooking.findOne({ bookingReference: reference });
//       if (!transaction) {
//         return res.status(404).json({ message: "Booking not found" });
//       }

//       // Prevent double creation
//       const existingTransaction = await Booking.findOne({ bookingReference: reference });
//       if (existingTransaction) {
//         return res.status(200).json({ message: "Transaction already processed" });
//       }

//       // Move from InitializedBooking → Booking
//       const txnObject = transaction.toObject ? transaction.toObject() : transaction;
//       const { _id, __v, ...rest } = txnObject;

//       const updateTransaction = await Booking.create({
//         ...rest,
//         status: "payment confirmed",
//         paymentIntentId: session.payment_intent,
//         paymentMethod: session.payment_method_types?.[0] || "unknown",
//       });

//       console.log("✅ Booking payment confirmed:", reference, event);

//       return res.status(200).json({
//         success: true,
//         message: "Transaction successful",
//         data: updateTransaction,
//       });
//     }

//     return res.status(200).json({ message: `Unhandled event type ${event.type}` });
//   } catch (error) {
//     next(error);
//   }
// };


export const webhookPaymentSuccess = async (req: Request, res: Response, next: NextFunction) => {
  const sig = req.headers["stripe-signature"];
  let event: Stripe.Event;

  try {
    // 👇 Stripe must use the raw body for verification
    const rawBody = (req as any).body instanceof Buffer ? (req as any).body : (req as any).rawBody;
    if (!rawBody) {
      throw new Error("No webhook payload provided — check middleware order.");
    }

    event = stripe.webhooks.constructEvent(
      rawBody,
      sig as string,
      process.env.STRIPE_WEBHOOK_SECRET as string
    );
  } catch (err: any) {
    console.error("⚠️ Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "charge.succeeded": {
        const charge = event.data.object as Stripe.Charge;
        // You can store reference in charge.metadata.reference when creating checkout session
        const reference = charge.metadata?.reference;
        if (!reference) {
          console.log("⚠️ Missing booking reference in metadata");
          break;
        }

        // Find the corresponding initialized booking
        const transaction = await InitializedBooking.findOne({ bookingReference: reference });
        if (!transaction) {
          console.log("⚠️ Booking not found for reference:", reference);
          break;
        }

        // Prevent duplicate processing
        const existingTransaction = await Booking.findOne({ bookingReference: reference });
        if (existingTransaction) {
          console.log("ℹ️ Booking already processed:", reference);
          break;
        }

        const txnObject = transaction.toObject ? transaction.toObject() : transaction;
        const { _id, __v, ...rest } = txnObject;

        const updateTransaction = await Booking.create({
          ...rest,
          status: "payment confirmed",
          stripeChargeId: charge.id,
          amountPaid: charge.amount / 100,
          paymentMethod: charge.payment_method_details?.type || "unknown",
        });

        console.log("✅ Booking payment confirmed for:", reference);
        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const reference = session.metadata?.reference;

        if (!reference) break;

        const transaction = await InitializedBooking.findOne({ bookingReference: reference });
        if (!transaction) break;

        await Booking.create({
          ...transaction.toObject(),
          status: "payment confirmed",
          stripeSessionId: session.id,
        });

        console.log("✅ Checkout completed for:", reference);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    return next(error);
  }
};




export const createBookingCheckout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bookingId } = req.query;

    const booking = await InitializedBooking.findById(bookingId);
    const amount = booking?.charge as number;
    const reference = booking?.bookingReference;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "ngn",
            product_data: {
              name: `Booking ID =${reference}`,
            },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${YOUR_DOMAIN}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${YOUR_DOMAIN}/cancel`,
    });

    return res.status(200).json({
      success: true,
      message: "Checkout session created successfully",
      url: session.url,
    });
  } catch (error) {
    return next(error);
  }
};
