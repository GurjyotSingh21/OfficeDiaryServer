import { createUser, findUserByEmail, findUserById, updatePassword, changePassword } from "../models/user.model.js";
import { hashPassword, comparePassword } from "../utils/password.util.js";
import { generateToken } from "../utils/jwt.util.js";

// Admin-provisioned account creation
export const signupService = async (name, email, password, role = "employee", mustReset = false) => {
  const existing = await findUserByEmail(email);
  if (existing) throw new Error("User already exists with this email");

  const hashed = await hashPassword(password);
  const user = await createUser(name, email, hashed, role, mustReset);
  return { id: user.id, email: user.email, role: user.role, must_reset_password: user.must_reset_password };
};

// Normal login; blocks if first-time reset required
export const loginService = async (email, password) => {
  const user = await findUserByEmail(email);
  if (!user) throw new Error("User not found");
  // console.log("🔍 Comparing:", currentPassword, user.password); // for reset
  console.log("🔍 Comparing:", password, user.password);        // for login
  // console.log("🔍 Incoming reset request:", req.body);

  const ok = await comparePassword(password, user.password);
  if (!ok) throw new Error("Invalid credentials");

  if (user.must_reset_password) {
    return { resetRequired: true, message: "Password reset required" };
  }

  const token = generateToken(user);
  return { token, user: { id: user.id, email: user.email, role: user.role } };
};

// First-time reset (no JWT yet): verify current password, set new password
export const firstLoginResetService = async (email, currentPassword, newPassword) => {
  if (!email || !currentPassword || !newPassword) {
    throw new Error("Missing required fields");
  }
  const user = await findUserByEmail(email);
  if (!user) throw new Error("User not found");

  if (!user.must_reset_password) throw new Error("Reset not required");

  const ok = await comparePassword(currentPassword, user.password);
  if (!ok) throw new Error("Current password is incorrect");

  const hashed = await hashPassword(newPassword);
  const updated = await updatePassword(user.id, hashed);
  return { id: updated.id, email: updated.email, role: updated.role };
};


// Authenticated password change
export const changePasswordService = async (userId, oldPassword, newPassword) => {
  const user = await findUserById(userId);
  if (!user) throw new Error("User not found");

  const ok = await comparePassword(oldPassword, user.password);
  if (!ok) throw new Error("Old password is incorrect");

  const hashed = await hashPassword(newPassword);
  const updated = await changePassword(userId, hashed);
  return { id: updated.id, email: updated.email, role: updated.role };
};
