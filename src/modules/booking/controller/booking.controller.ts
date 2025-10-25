import type { Request, Response, NextFunction } from "express";
import User from "../../user/model/user.model";
import Booking  from "../model/booking.model";
import InitializedBooking from "../model/initializedBooking.model";
import axios from "axios";
import Stripe from "stripe";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendBookingEmail, sendBookingPaymentEmail } from "../../../utils/emailService.utils";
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
      serviceType
    } = req.body;

    const requiredFields = { fullName, email, phoneNumber, province, zipCode, services, date, time, address, charge, serviceType };
    for (const [key, value] of Object.entries(requiredFields)) {
      if (!value) {
        return res.status(400).json({
          success: false,
          message: `Missing required field: ${key}`,
        });
      }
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
    user.wallet = undefined as unknown as any;

    const bookingReference = `darimaid-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const booking = await InitializedBooking.create({
      userId: user._id,
      services,
      cleaners: cleaners || [],
      date,
      time,
      serviceType,
      duration: duration || null,
      addon: addon || null,
      bookingReference,
      specialInstructions: specialInstructions || null,
      frequency: frequency || "one-time",
      address,
      charge,
      status: "pending",
    });

    await sendBookingEmail(user, booking);

    return res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      data: { user, booking },
    });
  } catch (error) {
    next(error);
  }
};


export const confirmBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bookingId } = req.params;
    const booking = await InitializedBooking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const user = await User.findById(booking.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (booking.status !== "pending") {
      return res.status(400).json({ success: false, message: "Booking is not in a pending state" });
    }

    return res.status(200).json({
      success: true,
      message: "Booking confirmed successfully.",
      data: { user, booking },
    });
  } catch (error) {
    next(error);
  }
}


export const createBookingPayment = async (req: Request, res: Response, next: NextFunction) => {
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
      serviceType
    } = req.body;

    const requiredFields = { fullName, email, phoneNumber, province, zipCode, services, date, time, address, charge, serviceType };
    for (const [key, value] of Object.entries(requiredFields)) {
      if (!value) {
        return res.status(400).json({
          success: false,
          message: `Missing required field: ${key}`,
        });
      }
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
    user.wallet = undefined as unknown as any;

    const bookingReference = `darimaid-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const booking = await InitializedBooking.create({
      userId: user._id,
      services,
      cleaners: cleaners || [],
      date,
      time,
      serviceType,
      duration: duration || null,
      addon: addon || null,
      bookingReference,
      specialInstructions: specialInstructions || null,
      frequency: frequency || "one-time",
      address,
      charge,
      status: "pending",
    });

    const amountRaw = booking?.charge;
    const amount = typeof amountRaw === "number" ? amountRaw : Number(amountRaw) || 0;
    const reference = (booking?.bookingReference ?? "").toString();

    const params: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd", // ngn
            product_data: {
              name: `Booking ID =${reference}`,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${YOUR_DOMAIN}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${YOUR_DOMAIN}/cancel`,
      metadata: {
        reference,
      },
    };

    const session = await stripe.checkout.sessions.create(params);
    const checkoutUrl = session.url || "";

    await sendBookingPaymentEmail(user, checkoutUrl);

    return res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      data: { user, booking, checkoutUrl },
    });
  } catch (error) {
    next(error);
  }
};


export const getBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const bookings = await Booking.find({userId: user._id}).sort({ createdAt: -1 });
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
    
    const { bookingId } = req.query;
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const user = await User.findById(booking.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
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
    const { email } = req.body;

    const user = await User.findOne({ email });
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
    // const userId = req.user?.id;

    // if (!userId) {
    //   return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    // }

    // const user = await User.findById(userId);
    // if (!user) {
    //   return res.status(404).json({ success: false, message: "User not found" });
    // }

    const { bookingId }= req.query;
    const booking = await InitializedBooking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

     const user = await User.findById(booking.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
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
    // const userId = req.user?.id;

    // if (!userId) {
    //   return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    // }

    // const user = await User.findById(userId);
    // if (!user) {
    //   return res.status(404).json({ success: false, message: "User not found" });
    // }

    const { bookingId } = req.params;
    const booking = await InitializedBooking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const user = await User.findById(booking.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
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
    // const userId = req.user?.id;

    // if (!userId) {
    //   return res.status(401).json({ success: false, message: "Unauthorized: Missing user ID" });
    // }

    // const user = await User.findById(userId);
    // if (!user) {
    //   return res.status(404).json({ success: false, message: "User not found" });
    // }

    const { bookingId } = req.query;
    const booking = await InitializedBooking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    const user = await User.findById(booking.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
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




export const webhookPaymentSuccess = async (req: Request, res: Response, next: NextFunction) => {
  const sig = req.headers["stripe-signature"];
  if (!sig) {
    return res.status(400).send("Missing Stripe signature header");
  }

  try {
    const event = await stripe.webhooks.constructEventAsync(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    console.log(`✅ Webhook received: ${event.type}`);

    let transaction: any = null;

    switch (event.type) {
      case "charge.succeeded":
      case "charge.updated": {
        const charge = event.data.object as Stripe.Charge;
        const reference = charge.metadata?.reference;
        if (!reference) {
          console.log("⚠️ No reference in charge metadata");
          break;
        }

        transaction = await InitializedBooking.findOne({
          bookingReference: reference,
        });
        if (!transaction) {
          console.log("⚠️ No InitializedBooking found for:", reference);
          break;
        }

        const existingBooking = await Booking.findOne({
          bookingReference: reference,
        });
        if (existingBooking) {
          console.log("ℹ️ Booking already processed:", reference);
          break;
        }

        const txnObject = transaction.toObject ? transaction.toObject() : transaction;
        const { _id, __v, ...rest } = txnObject;

        await Booking.create({
          ...rest,
          status: "successful",
          stripeChargeId: charge.id,
          amountPaid: charge.amount / 100,
          paymentMethod: charge.payment_method_details?.type || "unknown",
        });

        console.log(`✅ Charge recorded for booking: ${reference}`);
        break;
      }

      case "payment_intent.created": {
        const intent = event.data.object as Stripe.PaymentIntent;
        console.log(`ℹ️ PaymentIntent created: ${intent.id}`);
        break;
      }

      case "payment_intent.succeeded": {
        const intent = event.data.object as Stripe.PaymentIntent;
        const reference = intent.metadata?.reference;
        if (!reference) {
          console.log("⚠️ No reference in PaymentIntent metadata");
          break;
        }

        transaction = await InitializedBooking.findOne({
          bookingReference: reference,
        });
        if (!transaction) {
          console.log("⚠️ No InitializedBooking found for:", reference);
          break;
        }

        const existingBooking = await Booking.findOne({
          bookingReference: reference,
        });
        if (existingBooking) {
          console.log("ℹ️ Booking already processed:", reference);
          break;
        }

        const txnObject = transaction.toObject ? transaction.toObject() : transaction;
        const { _id, __v, ...rest } = txnObject;

        await Booking.create({
          ...rest,
          status: "successful",
          stripePaymentIntentId: intent.id,
          amountPaid: intent.amount_received / 100,
          paymentMethod: intent.payment_method_types[0] || "unknown",
        });

        console.log(`✅ PaymentIntent succeeded for booking: ${reference}`);
        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const reference = session.metadata?.reference;
        if (!reference) {
          console.log("⚠️ No reference in Checkout Session metadata");
          break;
        }

        transaction = await InitializedBooking.findOne({
          bookingReference: reference,
        });
        if (!transaction) {
          console.log("⚠️ No InitializedBooking found for:", reference);
          break;
        }

        const existingBooking = await Booking.findOne({
          bookingReference: reference,
        });
        if (existingBooking) {
          console.log("ℹ️ Booking already processed:", reference);
          break;
        }

        const txnObject = transaction.toObject ? transaction.toObject() : transaction;
        const { _id, __v, ...rest } = txnObject;

        await Booking.create({
          ...rest,
          status: "successful",
          stripeSessionId: session.id,
          amountPaid: session.amount_total ? session.amount_total / 100 : undefined,
          paymentMethod: "checkout",
        });

        console.log(`✅ Checkout completed for booking: ${reference}`);
        break;
      }

      default:
        console.log(`⚠️ Unhandled event type: ${event.type}`);
    }

    if (transaction && transaction._id) {
      await InitializedBooking.findByIdAndDelete(transaction._id);
    }

    res.status(200).json({ received: true });
  } catch (err: any) {
    console.error("⚠️ Webhook verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
};



export const createBookingCheckout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bookingId } = req.query;

    const booking = await InitializedBooking.findById(bookingId);
    if(!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      })
    }
    const amountRaw = booking?.charge;
    const amount = typeof amountRaw === "number" ? amountRaw : Number(amountRaw) || 0;
    const reference = (booking?.bookingReference ?? "").toString();

    const params: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd", // ngn
            product_data: {
              name: `Booking ID =${reference}`,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${YOUR_DOMAIN}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${YOUR_DOMAIN}/cancel`,
      metadata: {
        reference,
      },
    };

    const session = await stripe.checkout.sessions.create(params);

    return res.status(200).json({
      success: true,
      message: "Checkout session created successfully",
      url: session.url,
    });
  } catch (error) {
    return next(error);
  }
};
