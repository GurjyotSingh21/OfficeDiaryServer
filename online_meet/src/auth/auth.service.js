// src/auth/auth.service.js
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import db from "../config/db.js";

const OMS_JWT_SECRET = process.env.OMS_JWT_SECRET || "supersecret";

export async function signup(username, password) {
  const hashed = await bcrypt.hash(password, 10);
  await db.query(
    "INSERT INTO users (username, password) VALUES ($1, $2)",
    [username, hashed]
  );
  return jwt.sign({ username }, OMS_JWT_SECRET, { expiresIn: "1d" });
}

export async function login(username, password) {
  const result = await db.query(
    "SELECT * FROM users WHERE username = $1",
    [username]
  );
  const user = result.rows[0];
  if (!user) throw new Error("User not found");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error("Invalid credentials");

  return jwt.sign({ username }, OMS_JWT_SECRET, { expiresIn: "1d" });
}
