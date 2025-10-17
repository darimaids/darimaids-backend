import type { Request, Response, NextFunction } from 'express';
import { User } from '../../user/model/user.model';
import Cleaner  from '../model/cleaner.model';
import Booking from '../../booking/model/booking.model';




export const cleanerGetAllAssignedBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id }= req.user;
        const user = await User.findById(id);
        if(!user){
            return res.status(404).json({success: false, message: 'User not found'});
        }
        const assignedBookings = await Cleaner.find({userId: user._id})
        .sort({createdAt: -1})
        .populate('userId')
        .populate('bookingId', 'userId fullName address email phoneNumber')
        .lean()
        // .exec();
        if(assignedBookings.length === 0){
            return res.status(404).json({success: false, message: 'No bookings found'});
        }
        return res.status(200).json({success: true, message: "Bookings fetched successfully", data: assignedBookings});
    }
    catch (error) {
        return next(error);
    }
};



export const cleanerGetBookingById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id }= req.user;
        const user = await User.findById(id);
        if(!user){
            return res.status(404).json({success: false, message: 'User not found'});
        }

        const { bookingId } = req.query;
        if(!bookingId){
            return res.status(400).json({success: false, message: 'Booking ID is required'});
        }
        const booking = await Booking.findById(bookingId)
        .populate('userId')
        .populate('bookingId', 'userId fullName address email phoneNumber')
        .lean()
        // .exec();
        if(!booking){
            return res.status(404).json({success: false, message: 'Booking not found'});
        }
        return res.status(200).json({success: true, message: "Bookings fetched successfully", data: booking });
    }catch (error) {
        return next(error);
    }
};



export const cleanerAcceptBooking = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const { bookingId } = req.query;

    const cleaner = await Cleaner.findOne({ userId: user._id, bookingId });
    if (!cleaner) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    let updatedStatus = {};
    if (cleaner.isAccepted && cleaner.status === "accepted") {
      updatedStatus = { isAccepted: false, status: "cancelled" };
    } else {
      updatedStatus = { isAccepted: true, status: "accepted" };
    }

    const updatedCleaner = await Cleaner.findByIdAndUpdate(
      cleaner._id,
      updatedStatus,
      { new: true }
    )
      .populate("userId")
      .populate("bookingId", "userId fullName address email phoneNumber")
      .lean();

    const actionMessage =
      updatedCleaner?.status === "accepted"
        ? "Booking accepted successfully"
        : "Booking cancelled successfully";

    return res.status(200).json({
      success: true,
      message: actionMessage,
      data: updatedCleaner,
    });
  } catch (error) {
    return next(error);
  }
};


export const completedCleaningService = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const { bookingId } = req.query;

    const cleaner = await Cleaner.findOne({ userId: user._id, bookingId });
    if (!cleaner) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (cleaner.status !== "accepted") {
      return res.status(400).json({
        success: false,
        message: "You can only complete an accepted booking",
      });
    }

    const updatedCleaner = await Cleaner.findByIdAndUpdate(
      cleaner._id,
      { status: "completed" },
      { new: true }
    )
      .populate("userId")
      .populate("bookingId", "userId fullName address email phoneNumber")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Cleaning service completed successfully",
      data: updatedCleaner,
    });
  } catch (error) {
    return next(error);
  }
};
