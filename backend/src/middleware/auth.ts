import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";

const AUTH_ERROR = { message: "Unauthorized" };

export const auth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const bearerToken = header?.startsWith("Bearer ") ? header.split(" ")[1] : null;
  const cookieToken = req.cookies?.budget_token;
  const token = bearerToken || cookieToken;
  if (!token) {
    return res.status(401).json(AUTH_ERROR);
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "changeme") as { id: string };
    req.userId = new Types.ObjectId(payload.id);
    return next();
  } catch (err) {
    return res.status(401).json(AUTH_ERROR);
  }
};
