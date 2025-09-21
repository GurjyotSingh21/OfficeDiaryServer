import { verifyToken } from "../utils/jwt.util.js";
import jwt from "jsonwebtoken";


export const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];
  console.log("🔐 Incoming token:", token);
  console.log("🔐 JWT_SECRET:", process.env.JWT_SECRET);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Decoded token:", decoded);

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name
    };

    next();
  } catch (err) {
    console.error("❌ JWT verification error:", err.message);

    const isExpired = err.name === 'TokenExpiredError';
    const message = isExpired
      ? 'Invalid or expired token'
      : 'Invalid token';

    return res.status(403).json({ message });
  }
};



// ✅ Middleware to verify JWT and attach user to request
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  console.log("🔐 Token received:", token);

  if (!token) {
    return res.status(401).json({ message: "Missing token" });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;

    // Optional: log authenticated user
    console.log("✅ Authenticated user:", decoded);

    return next();
  } catch (err) {
    return res.status(401).json({
      message: err.message || "Invalid or expired token",
    });
  }
};
export const authenticateAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }
  next();
};

//  Middleware to restrict access based on user roles
// export const allowRoles =
//   (roles = []) =>
//   (req, res, next) => {
//     const userRole = req.user?.role;

// // ✅ Middleware to restrict access based on user roles
// export const allowRoles = (roles = []) => (req, res, next) => {
//   const userRole = req.user?.role;

//     // Optional: make role check case-insensitive
//     const allowed = roles
//       .map((r) => r.toLowerCase())
//       .includes(userRole.toLowerCase());

//   // // Optional: make role check case-insensitive
//   // const allowed = roles.map(r => r.toLowerCase()).includes(userRole.toLowerCase());

//   if (!allowed) {
//     return res.status(403).json({
//       message: `Forbidden: role '${userRole}' not allowed`,
//     });
//   }

//   return next();
// };

