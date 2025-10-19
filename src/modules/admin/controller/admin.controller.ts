import type { Request, Response, NextFunction } from "express";
import User from "../../user/model/user.model";
import Booking  from "../../booking/model/booking.model";
import InitializedBooking from "../../booking/model/initializedBooking.model";
import Bank from "../../cleaner/model/bank.model";
import Cleaner  from '../../cleaner/model/cleaner.model';
import { startOfWeek, endOfWeek, subWeeks, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { sendWorkerRegisteredEmail } from "../../../utils/emailService.utils"
import Token from "../../user/model/token.model";
import bcrypt from "bcryptjs";
import crypto from "crypto";




export const totalUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Total users overall
    const totalUsersCount = await User.countDocuments({ role: "customer" });

    // This week’s date range
    const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const thisWeekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

    // Last week’s date range
    const lastWeekStart = startOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });
    const lastWeekEnd = endOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });

    // Users created last week and this week
    const lastWeekUsers = await User.countDocuments({
      createdAt: { $gte: lastWeekStart, $lte: lastWeekEnd },
      role: "customer" 
    });

    const thisWeekUsers = await User.countDocuments({
      createdAt: { $gte: thisWeekStart, $lte: thisWeekEnd },
      role: "customer"
    });

    // Percentage change = ((thisWeek - lastWeek) / lastWeek) * 100
    const percentageChange =
      lastWeekUsers > 0
        ? ((thisWeekUsers - lastWeekUsers) / lastWeekUsers) * 100
        : thisWeekUsers > 0
        ? 100
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalUsers: totalUsersCount,
        thisWeekUsers,
        lastWeekUsers,
        percentageChange: Number(percentageChange.toFixed(2)),
      },
    });
  } catch (error) {
    next(error);
  }
};



export const totalWorkers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Total users overall
    const totalUsersCount = await User.countDocuments({ role: "worker" });

    // This week’s date range
    const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const thisWeekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

    // Last week’s date range
    const lastWeekStart = startOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });
    const lastWeekEnd = endOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });

    // Users created last week and this week
    const lastWeekUsers = await User.countDocuments({
      createdAt: { $gte: lastWeekStart, $lte: lastWeekEnd },
      role: "worker" 
    });

    const thisWeekUsers = await User.countDocuments({
      createdAt: { $gte: thisWeekStart, $lte: thisWeekEnd },
      role: "worker"
    });

    // Percentage change = ((thisWeek - lastWeek) / lastWeek) * 100
    const percentageChange =
      lastWeekUsers > 0
        ? ((thisWeekUsers - lastWeekUsers) / lastWeekUsers) * 100
        : thisWeekUsers > 0
        ? 100
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalWorkers: totalUsersCount,
        thisWeekUsers,
        lastWeekUsers,
        percentageChange: Number(percentageChange.toFixed(2)),
      },
    });
  } catch (error) {
    next(error);
  }
};



export const totalRevenue = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // ===== Total Revenue Overall =====
    const totalRevenueAgg = await Booking.aggregate([
      { $match: { status: "successful" } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amountPaid" }, // ✅ fixed field
        },
      },
    ]);
    const totalRevenue = totalRevenueAgg[0]?.totalRevenue || 0;

    // ===== Date Ranges =====
    const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const thisWeekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const lastWeekStart = startOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });
    const lastWeekEnd = endOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });

    // ===== Last Week Revenue =====
    const lastWeekAgg = await Booking.aggregate([
      {
        $match: {
          status: "successful",
          createdAt: { $gte: lastWeekStart, $lte: lastWeekEnd },
        },
      },
      { $group: { _id: null, totalRevenue: { $sum: "$amountPaid" } } }, // ✅ fixed
    ]);
    const lastWeekRevenue = lastWeekAgg[0]?.totalRevenue || 0;

    // ===== This Week Revenue =====
    const thisWeekAgg = await Booking.aggregate([
      {
        $match: {
          status: "successful",
          createdAt: { $gte: thisWeekStart, $lte: thisWeekEnd },
        },
      },
      { $group: { _id: null, totalRevenue: { $sum: "$amountPaid" } } }, // ✅ fixed
    ]);
    const thisWeekRevenue = thisWeekAgg[0]?.totalRevenue || 0;

    // ===== Percentage Change =====
    const percentageChange =
      lastWeekRevenue > 0
        ? ((thisWeekRevenue - lastWeekRevenue) / lastWeekRevenue) * 100
        : thisWeekRevenue > 0
        ? 100
        : 0;

    // ===== Response =====
    return res.status(200).json({
      success: true,
      data: {
        totalRevenue,
        thisWeekRevenue,
        lastWeekRevenue,
        percentageChange: Number(percentageChange.toFixed(2)),
      },
    });
  } catch (error) {
    next(error);
  }
};



export const totalBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // ===== Total Bookings Overall =====
    const totalBookingsCount = await Booking.countDocuments({});

    // ===== Date Ranges =====
    const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const thisWeekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const lastWeekStart = startOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });
    const lastWeekEnd = endOfWeek(subWeeks(new Date(), 1), { weekStartsOn: 1 });

    // ===== This Week’s Bookings =====
    const thisWeekBookings = await Booking.countDocuments({
      createdAt: { $gte: thisWeekStart, $lte: thisWeekEnd },
    });

    // ===== Last Week’s Bookings =====
    const lastWeekBookings = await Booking.countDocuments({
      createdAt: { $gte: lastWeekStart, $lte: lastWeekEnd },
    });

    // ===== Percentage Change =====
    const percentageChange =
      lastWeekBookings > 0
        ? ((thisWeekBookings - lastWeekBookings) / lastWeekBookings) * 100
        : thisWeekBookings > 0
        ? 100
        : 0;

    // ===== Response =====
    return res.status(200).json({
      success: true,
      data: {
        totalBookings: totalBookingsCount,
        thisWeekBookings,
        lastWeekBookings,
        percentageChange: Number(percentageChange.toFixed(2)),
      },
    });
  } catch (error) {
    next(error);
  }
};



export const revenueGraphs = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Ensure only completed bookings are counted
    const matchCompleted = { status: "successfull" };

    // === 1️⃣ Weekly Revenue ===
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

    const weeklyRevenue = await Booking.aggregate([
      { $match: { ...matchCompleted, createdAt: { $gte: weekStart, $lte: weekEnd } } },
      {
        $group: {
          _id: { $dayOfWeek: "$createdAt" },
          total: { $sum: "$amountPaid" },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    // === 2️⃣ Monthly Revenue ===
    const monthStart = startOfMonth(new Date());
    const monthEnd = endOfMonth(new Date());

    const monthlyRevenue = await Booking.aggregate([
      { $match: { ...matchCompleted, createdAt: { $gte: monthStart, $lte: monthEnd } } },
      {
        $group: {
          _id: { $dayOfMonth: "$createdAt" },
          total: { $sum: "$amountPaid" },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    // === 3️⃣ Yearly Revenue ===
    const yearStart = startOfYear(new Date());
    const yearEnd = endOfYear(new Date());

    const yearlyRevenue = await Booking.aggregate([
      { $match: { ...matchCompleted, createdAt: { $gte: yearStart, $lte: yearEnd } } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          total: { $sum: "$amountPaid" },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    // === 🧮 Format Response ===
    return res.status(200).json({
      success: true,
      data: {
        weeklyRevenue: weeklyRevenue.map(item => ({ dayOfWeek: item._id, total: item.total })),
        monthlyRevenue: monthlyRevenue.map(item => ({ dayOfMonth: item._id, total: item.total })),
        yearlyRevenue: yearlyRevenue.map(item => ({ month: item._id, total: item.total })),
      },
    });
  } catch (error) {
    next(error);
  }
};



export const jobCleaningServiceGraphs = async ( req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    if (!id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    // Verify user exists if needed (optional)
    // const user = await User.findById(id);
    // if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const now = new Date();

    // --- Time Ranges ---
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());

    const startOfLastWeek = new Date(startOfWeek);
    startOfLastWeek.setDate(startOfWeek.getDate() - 7);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const startOfLastYear = new Date(now.getFullYear() - 1, 0, 1);
    const endOfLastYear = new Date(now.getFullYear() - 1, 11, 31);

    // --- Helper to aggregate ---
    const aggregateData = async (start: Date, end: Date) => {
      return Cleaner.aggregate([
        {
          $match: {
            status: "completed",
            createdAt: { $gte: start, $lte: end },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
              day: { $dayOfMonth: "$createdAt" },
            },
            totalCompleted: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
      ]);
    };

    // --- Fetch datasets ---
    const thisWeek = await aggregateData(startOfWeek, now);
    const lastWeek = await aggregateData(startOfLastWeek, startOfWeek);

    const thisMonth = await aggregateData(startOfMonth, now);
    const lastMonthData = await aggregateData(startOfLastMonth, endOfLastMonth);

    const thisYear = await aggregateData(startOfYear, now);
    const lastYearData = await aggregateData(startOfLastYear, endOfLastYear);

    // --- Growth percentage helper ---
    const calcGrowth = (current: number, previous: number) =>
      previous === 0 ? 100 : ((current - previous) / previous) * 100;

    // --- Summary values ---
    const totalThisWeek = thisWeek.reduce((a, b) => a + b.totalCompleted, 0);
    const totalLastWeek = lastWeek.reduce((a, b) => a + b.totalCompleted, 0);
    const totalThisMonth = thisMonth.reduce((a, b) => a + b.totalCompleted, 0);
    const totalLastMonth = lastMonthData.reduce((a, b) => a + b.totalCompleted, 0);
    const totalThisYear = thisYear.reduce((a, b) => a + b.totalCompleted, 0);
    const totalLastYear = lastYearData.reduce((a, b) => a + b.totalCompleted, 0);

    // --- Growth rates ---
    const weeklyGrowth = calcGrowth(totalThisWeek, totalLastWeek);
    const monthlyGrowth = calcGrowth(totalThisMonth, totalLastMonth);
    const yearlyGrowth = calcGrowth(totalThisYear, totalLastYear);

    // --- Response ---
    return res.status(200).json({
      success: true,
      message: "Cleaning service graph data retrieved successfully",
      data: {
        thisWeek,
        lastWeek,
        thisMonth,
        lastMonth: lastMonthData,
        thisYear,
        lastYear: lastYearData,
        summary: {
          totalThisWeek,
          totalLastWeek,
          weeklyGrowth: `${weeklyGrowth.toFixed(1)}%`,
          totalThisMonth,
          totalLastMonth,
          monthlyGrowth: `${monthlyGrowth.toFixed(1)}%`,
          totalThisYear,
          totalLastYear,
          yearlyGrowth: `${yearlyGrowth.toFixed(1)}%`,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};


export const adminGetAllRecentBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bookings = await Booking.find({ isAssigned: false })
    .sort({ createdAt: -1 })
    .populate("userId", "fullName email phoneNumber address");
    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No bookings found',
      });
    };
    return res.status(200).json({
      success: true,
      message: 'All bookings retrieved successfully',
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
}



export const adminGetAllCleaners = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.find({ role: 'worker' });
    if (user.length === 0) {
         return res.status(404).json({ success: false, message: "No cleaners found" });
    }

    return res.status(200).json({
      success: true,
      message: 'All cleaners retrieved successfully',
      data: user,
    });

    }catch (error) {
    next(error);
    }
};


export const adminAssignedBookingToCleaner = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { workerId, bookingId } = req.query;
    const user = await User.findById(workerId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'No bookings found',
      });
    }

    await Cleaner.create({
      userId: user._id,
      bookingId: booking._id,
    });

    await Booking.findByIdAndUpdate(bookingId, { isAssigned: true }, { new: true });
    return res.status(200).json({
      success: true,
      message: 'Cleaner assigned successfully',        
    });

    }catch (error) {
    next(error);
    }
};



// export const adminGetAllBookings = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const bookings = await Booking.find()
//     .sort({ createdAt: -1 })
//     .populate('userId', 'fullName email')
//     if (bookings.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: 'No bookings found',
//       });
//     };
//     return res.status(200).json({
//       success: true,
//       message: 'All bookings retrieved successfully',
//       data: bookings,
//     });
//   }catch (error) {
//     next(error);
//   }
// }

export const adminGetAllBookings = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // === Optional query filters ===
    const { page = 1, limit = 20, status, paymentMethod } = req.query;

    const filters: any = {};
    if (status) filters.status = status;
    if (paymentMethod) filters.paymentMethod = paymentMethod;

    // === Pagination ===
    const skip = (Number(page) - 1) * Number(limit);

    // === Fetch bookings ===
    const [bookings, total] = await Promise.all([
      Booking.find(filters)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate("userId", "fullName email"),
      Booking.countDocuments(filters),
    ]);

    if (bookings.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No bookings found",
      });
    }

    // === Response ===
    return res.status(200).json({
      success: true,
      message: "All bookings retrieved successfully",
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};



export const adminGetBookingById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bookingId } = req.query;
    const booking = await Booking.findById(bookingId)
    .populate('userId', 'fullName email phoneNumber address province zipCode state')
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'No bookings found',
      });
    };
    return res.status(200).json({
      success: true,
      message: 'Booking retrieved successfully',
      data: booking,
    })
}catch (error) {
    next(error);
  }
}



export const adminRegisterWorker = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      firstName,
      lastName,
      email,
      address,
      phoneNumber,
      workExperience,
      gender,
      dateOfBirth,
      role
    } = req.body;

    if (!firstName || !lastName || !email || !address || !phoneNumber) {
      return res.status(400).json({
        message:
          "Please fill in all required fields: firstName, lastName, email, password, address, and phoneNumber.",
      });
    }

    const password = crypto.randomBytes(3).toString("hex");
    // Math.floor(Math.random() * 1000000000) as string;

    const existingUser = await User.findOne({ email });

    if (existingUser && !existingUser.isVerified) {
      let existingToken = await Token.findOne({ userId: existingUser._id });

      // If token expired or missing, generate new one
      if (!existingToken) {
        existingToken = await Token.create({
          userId: existingUser._id,
          token: Math.floor(Math.random() * 1000000),
          expiresAt: Date.now() + 3600000, // 1 hour
        });
      }

      await sendWorkerRegisteredEmail(existingUser, password);

      return res.status(200).json({
        success: true,
        message:
          "Your account is not verified. A new verification email has been sent to your email address.",
      });
    }

    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({ success: false, message: "User already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let workerExperience = workExperience;
    if (typeof workerExperience === "string") {
      try {
        workerExperience = JSON.parse(workerExperience);
      } catch (err) {
        return res.status(400).json({ message: "Invalid workerExperience format." });
      }
    }

    const image = (req as any).uploadedImages?.[0]?.url || null;

    const newUser = await User.create({
      fullName: `${firstName} ${lastName}`,
      email,
      password: hashedPassword,
      address,
      phoneNumber,
      workExperience: workerExperience,
      gender,
      dateOfBirth,
      image,
      role: role || "worker",
      isVerified: true,
    });

    const token = await Token.create({
      userId: newUser._id,
      token: Math.floor(Math.random() * 1000000),
      expiresAt: Date.now() + 3600000, // 1 hour
    });

    await sendWorkerRegisteredEmail(newUser, password);

    newUser.password = undefined as unknown as string;

    return res.status(201).json({
      success: true,
      message: "Worker registered successfully. Please verify your email.",
      data: newUser,
    });
  } catch (error) {
    next(error);
  }
};



export const adminGetAllBanks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const banks = await Bank.find();
    if(banks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No banks found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "All banks retrieved successfully",
      data: banks,
    });
  } catch (error) {
    next(error);
  }
}


export const adminGetBankById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bankId } = req.query;
    const bank = await Bank.findById(bankId);
    if (!bank) {
      return res.status(404).json({
        success: false,
        message: "Bank not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Bank retrieved successfully",
      data: bank,
    })
  } catch (error) {
    next(error);
  }
}