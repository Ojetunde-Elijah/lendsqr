// Extend Express Request to carry the authenticated user payload
// This avoids the use of `(req as any).user` throughout the codebase

declare namespace Express {
  interface Request {
    user?: {
      userId: number;
      email: string;
    };
  }
}
