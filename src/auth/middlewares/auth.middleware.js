import { verifyToken } from "../utils/jwt.util.js";
import jwt from 'jsonwebtoken';


export const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];
  console.log(" Incoming token:", token);
  console.log(" JWT_SECRET:", process.env.JWT_SECRET);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
<<<<<<< HEAD
    console.log("Decoded token:", decoded);
=======
    console.log("✅ Decoded token:", decoded);

>>>>>>> 6110802 (break,profile)
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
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


<<<<<<< HEAD
// Middleware to verify JWT and attach user to request
=======

// ✅ Middleware to verify JWT and attach user to request
>>>>>>> 6110802 (break,profile)
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  console.log(" Token received:", token);

  if (!token) {
    return res.status(401).json({ message: "Missing token" });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;

    // Optional: log authenticated user
    console.log("Authenticated user:", decoded);

    return next();
  } catch (err) {
    return res.status(401).json({
      message: err.message || "Invalid or expired token",
    });
  }
};
export const authenticateAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Admins only' });
  }
  next();
};


// Middleware to restrict access based on user roles
export const allowRoles = (roles = []) => (req, res, next) => {
  const userRole = req.user?.role;

  if (!userRole) {
    return res.status(401).json({ message: "Unauthorized: no role found" });
  }

  // Optional: make role check case-insensitive
  const allowed = roles.map(r => r.toLowerCase()).includes(userRole.toLowerCase());

  if (!allowed) {
    return res.status(403).json({
      message: `Forbidden: role '${userRole}' not allowed`,
    });
  }

  return next();
};



const roleHierarchy = {
    developer: 1,
    team_lead: 2,
    tech_lead: 3,
    manager: 4,
    hr: 5,
    admin: 6
};

// req.user = { id, role, department_id }
export const checkAccess = (req, res, next) => {
  
  const userId = req.headers['x-user-id'];
  const role = req.headers['x-user-role'];
  const departmentId = req.headers['x-user-department'];

  if (!userId || !role) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  req.user = { 
    id: parseInt(userId), 
    role, 
    department_id: departmentId ? parseInt(departmentId) : null 
  };

  next();
};

// Filter accessible user IDs based on hierarchy
export const filterAccessibleUsers = async (req, res, next) => {
    const { role, id, department_id } = req.user;
    let query = '';
    let params = [];

    switch(role){
        case 'developer':
            query = 'SELECT id FROM users WHERE id=$1';
            params = [id];
            break;
        case 'team_lead':
        case 'tech_lead':
            query = 'SELECT id FROM users WHERE department_id=$1 AND role=$2';
            params = [department_id, 'employee'];
            break;
        case 'manager':
            query = 'SELECT id FROM users WHERE department_id=$1';
            params = [department_id];
            break;
        case 'hr':
        case 'admin':
            query = 'SELECT id FROM users';
            params = [];
            break;
        default:
            return res.status(403).json({ message: "Access denied" });
    }
    try {
        const usersRes = await pool.query(query, params);
        req.accessibleUserIds = usersRes.rows.map(u=>u.id);
        next();
    } catch(err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
};

