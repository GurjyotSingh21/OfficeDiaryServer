// src/auth/auth.middleware.js
import jwt from "jsonwebtoken";
const OMS_JWT_SECRET = process.env.OMS_JWT_SECRET || "supersecret";

export function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });

  try {
    const decoded = jwt.verify(token, OMS_JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid token" });
  }
}
