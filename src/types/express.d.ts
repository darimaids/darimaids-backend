declare global {
  namespace Express {
    interface Request {
      user?: any;
      uploadedImages?: Array<{
        url: string;
        fileId: string;
      }>;
    }
  }
}

export {};