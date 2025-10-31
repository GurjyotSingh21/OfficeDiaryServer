import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const OMS_JWT_SECRET = process.env.OMS_JWT_SECRET || "your_j";
const OMS_JWT_EXPIRES_IN = process.env.OMS_JWT_EXPIRES_IN || "30d";

export const generateToken = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role, name: user.name };
  return jwt.sign(payload, OMS_JWT_SECRET, { expiresIn: OMS_JWT_EXPIRES_IN });
};

export const verifyToken = (token) => jwt.verify(token, OMS_JWT_SECRET);
