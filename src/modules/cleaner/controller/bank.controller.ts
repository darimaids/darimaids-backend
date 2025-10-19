import type { Request, Response, NextFunction } from 'express';
import User from '../../user/model/user.model';
import Cleaner  from '../model/cleaner.model';
import Bank from '../model/bank.model';



export const createBank = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.user;
    const { bankName, accountNumber, accountName } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const existingBank = await Bank.findOne({ userId: user._id });
    if (existingBank) {
      return res.status(400).json({
        success: false,
        message: "You already have a bank account added. Only one bank account is allowed.",
      });
    }

    const bank = await Bank.create({
      userId: user._id,
      bankName,
      accountNumber,
      accountName,
    });

    return res.status(201).json({
      success: true,
      message: "Bank account created successfully",
      bank,
    });
  } catch (error) {
    next(error);
  }
};



export const getBank = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id }= req.user;
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: true, message: 'User not found' });
        }
        
        const bank = await Bank.findOne({ userId: user._id });
        if (!bank) {
            return res.status(404).json({ success: true, message: 'Bank account not found' });
        }
        return res.status(200).json({  success: true, message: 'Bank account retrieved successfully', bank });
    } catch (error) {
        next(error);
        }
}


export const updateBank = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id }= req.user;
        const { bankName, accountNumber, accountName } = req.body;
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: true, message: 'User not found' });
        }

        const { bankId }= req.params;
        
        const bank = await Bank.findByIdAndUpdate(bankId, { bankName, accountNumber, accountName }, { new: true });
        if (!bank) {
            return res.status(404).json({ success: true, message: 'Bank account not found' });
        }
        return res.status(200).json({  success: true, message: 'Bank account updated successfully', bank });
    }catch (error) {
        next(error);
    }
}


export const deleteBank = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id }= req.user;
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: true, message: 'User not found' });
        }
       
        const bank = await Bank.findOneAndDelete({ userId: user._id });
        if (!bank) {
            return res.status(404).json({ success: true, message: 'Bank account not found' });
        }
        return res.status(200).json({  success: true, message: 'Bank account deleted successfully' });
    }catch (error) {
        next(error);
    }
}