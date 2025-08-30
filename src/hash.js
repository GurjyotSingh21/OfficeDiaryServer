// src/hash.js
import bcrypt from 'bcrypt';

const run = async () => {
  const hashedPassword = await bcrypt.hash('root', 10);
  console.log("🔐 Hashed password:", hashedPassword);
};

run();
