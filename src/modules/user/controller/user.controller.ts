import type { Request, Response, NextFunction } from 'express';
import User from '../model/user.model';
import Token  from '../model/token.model';
import * as crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sendForgotPasswordEmail, sendResetPasswordEmail, sendVerifyTokenEmail } from '../../../utils/emailService.utils';




export const registerCustomer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, email, password, address, phoneNumber, province, zipCode } = req.body;

    if (!fullName || !email || !password || !address || !phoneNumber || !province || !zipCode) {
      return res.status(400).json({
        message:
          "Please fill in all fields, including password, address, phone number, province, and zip code",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser && !existingUser.isVerified) {
      await Token.deleteMany({ userId: existingUser._id });

      const token = await Token.create({
        userId: existingUser._id,
        token: Math.floor(Math.random() * 1000000),
        expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes
      });

      await sendVerifyTokenEmail(existingUser, token.token);

      return res.status(400).json({
        success: false,
        message:
          "Your account is not verified. A new verification email has been sent to your inbox.",
      });
    }

    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists." });
    }

    const existingPhoneNumber = await User.findOne({ phoneNumber });
    if (existingPhoneNumber) {
      return res.status(400).json({ success: false, message: "Phone number already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      address,
      phoneNumber,
      province,
      zipCode,
      role: "customer",
    });

    const token = await Token.create({
      userId: user._id,
      token: Math.floor(Math.random() * 1000000),
      expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes
    });
    
    await sendVerifyTokenEmail(user, token.token );

    user.password = undefined as unknown as string;
    user.workExperience = undefined as unknown as any;

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully. Please verify your email.",
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};



export const registerWorker = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      address,
      phoneNumber,
      workExperience,
      gender,
      dateOfBirth,
    } = req.body;

    if (!firstName || !lastName || !email || !password || !address || !phoneNumber) {
      return res.status(400).json({
        message:
          "Please fill in all required fields: firstName, lastName, email, password, address, and phoneNumber.",
      });
    }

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

      await sendVerifyTokenEmail(existingUser, existingToken.token);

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
      role: "worker",
      isVerified: false,
    });

    const token = await Token.create({
      userId: newUser._id,
      token: Math.floor(Math.random() * 1000000),
      expiresAt: Date.now() + 3600000, // 1 hour
    });

    await sendVerifyTokenEmail(newUser, token.token);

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



export const emailVerification = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { token } = req.query;
        const userToken = await Token.findOne({ token });
        if (!userToken) {
            return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        }
        const user = await User.findById(userToken.userId);
        if (!user) {
            return res.status(400).json({ success: false, message: 'User not found' });
        }
        user.isVerified = true;
        await user.save();
        await Token.findByIdAndDelete(userToken._id);
        return res.status(200).json({ success: true, message: 'Email verified successfully' });
    } catch (error) {

        }
}


export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Please fill in all fields' });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'User does not exist or invalid credentials' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        if (!user.isVerified) {
            return res.status(400).json({ message: 'Please verify your email, or resend verification email' });
        }
        user.password = undefined as unknown as string;
        if (user.role === 'customer') {
            user.workExperience = undefined as unknown as any;
        }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET as string, { expiresIn: '24h' });
        return res.status(200).json({ success: true, message: 'Login successful', data: { token, user } });
    }catch (error) {
        return next(error);        
    }
}


export const userViewProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.user;
      const worker = await User.findById(id);
      if (!worker) {
          return res.status(404).json({ message: 'User not found' });
      }
      worker.password = undefined as unknown as string;
      if (worker.role === 'customer') {
          worker.workExperience = undefined as unknown as any;
      }
      return res.status(200).json({ success: true, message: 'User profile retrieved successfully', data: worker });
    } catch (error) {
      return next(error);
    }
}


export const userUpdateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized: User ID is missing" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const {
      firstName,
      lastName,
      address,
      phoneNumber,
      province,
      workExperience,
      gender,
      dateOfBirth
    } = req.body;

    // ✅ Validate required fields
    const requiredFields = { firstName, lastName, address, phoneNumber };
    const missingFields = Object.entries(requiredFields)
      .filter(([_, value]) => !value)
      .map(([key]) => key);

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(", ")}`
      });
    }

    // ✅ Parse workExperience safely
    let parsedExperience = workExperience;
    if (typeof parsedExperience === "string") {
      try {
        parsedExperience = JSON.parse(parsedExperience);
      } catch (err) {
        return res.status(400).json({ message: "Invalid workExperience format, must be JSON" });
      }
    }

    // ✅ Handle uploaded image if available
    const uploadedImage = (req as any).uploadedImages?.[0]?.url || null;

    // ✅ Prepare update data
    const updateData: any = {
      fullName: `${firstName} ${lastName}`,
      address,
      phoneNumber,
      province,
      workExperience: parsedExperience,
      gender,
      dateOfBirth,
    };

    if (uploadedImage) {
      updateData.profileImage = uploadedImage;
    }

    const updatedUser = await User.findByIdAndUpdate(user._id, updateData, { new: true }).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (updatedUser.role === "customer") {
      updatedUser.workExperience = undefined as any;
    }

    return res.status(200).json({
      success: true,
      message: "User profile updated successfully",
      data: updatedUser
    });

  } catch (error) {
    next(error);
  }
};



export const userUploadImage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.user;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const image = (req as any).uploadedImages?.[0]?.url || null;
      const updatedProfile = await User.findByIdAndUpdate(user._id, { image }, { new: true });
      if (!updatedProfile) {
        return res.status(404).json({ message: 'User profile not found' });
      }
      updatedProfile.password = undefined as unknown as string;
      if (updatedProfile.role === 'customer') {
          updatedProfile.workExperience = undefined as unknown as any;
      }
      return res.status(200).json({ success: true, message: 'User profile image updated successfully', data: updatedProfile });
    } catch (error) {
      return next(error);
    }
}


export const userUpdatePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.user;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const { oldPassword, newPassword } = req.body;
      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid old password' });
      }
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);
      const updatedProfile = await User.findByIdAndUpdate(user._id, { password: hashedPassword }, { new: true });
      if (!updatedProfile) {
        return res.status(404).json({ message: 'User profile not found' });
      }
      updatedProfile.password = undefined as unknown as string;
      if (updatedProfile.role === 'customer') {
          updatedProfile.workExperience = undefined as unknown as any;
      }
      return res.status(200).json({ success: true, message: 'User password updated successfully', data: updatedProfile });
      }catch (error) {
        return next(error);
      }
}


export const userDeleteProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.user;
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      await User.findByIdAndDelete(user._id);
      return res.status(200).json({ success: true, message: 'User profile deleted successfully' });
    } catch (error) {
      return next(error);
    }
};


export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const resetToken = await Token.create({
        userId: user._id,
        token: crypto.randomBytes(3).toString('hex'),
      });

      await sendForgotPasswordEmail(user, resetToken.token);
      await sendResetPasswordEmail(user, resetToken.token);
      return res.status(200).json({ success: true, message: 'Reset password link sent to your email' });
    } catch (error) {
      return next(error);
    }        
}


export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.params;
      const { password } = req.body;
      const resetToken = await Token.findOne({ token });
      if (!resetToken) {
        return res.status(404).json({ message: 'Invalid reset token' });
      }
      const user = await User.findById(resetToken.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      await User.findByIdAndUpdate(user._id, { password: hashedPassword });
      await Token.findByIdAndDelete(resetToken._id);
      return res.status(200).json({ success: true, message: 'Password reset successfully' });
      }catch (error) {
        return next(error);
      }
};