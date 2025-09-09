import dotenv from "dotenv";
dotenv.config();
import { hashPassword } from "../src/auth/utils/password.util.js";
import { createUser, findUserByEmail } from "../src/auth/models/user.model.js";

const run = async () => {
  try {
    if (process.env.NODE_ENV !== "development") {
      console.error("Seeding allowed only in development. Set NODE_ENV=development");
      process.exit(1);
    }
    const name = process.env.ADMIN_SEED_NAME || "System Admin";
    const email = process.env.ADMIN_SEED_EMAIL || "admin@example.com";
    const password = process.env.ADMIN_SEED_PASSWORD || "Admin@123";
    const role = process.env.ADMIN_SEED_ROLE || "admin";

    const existing = await findUserByEmail(email);
    if (existing) {
      console.log("Admin already exists:", email);
      process.exit(0);
    }

    const hashed = await hashPassword(password);
    const user = await createUser(name, email, hashed, role);
    console.log("✅ Admin created:", { id: user.id, email: user.email, role: user.role });
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
};

run();
