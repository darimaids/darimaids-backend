import type { Request, Response, NextFunction } from 'express';
const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
    const statusCode = err.status || 500;
    res.status(statusCode).json({
      message: err.message || "Internal Server Error",
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  };
  
 export default errorMiddleware;
  