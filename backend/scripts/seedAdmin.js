import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { User } from "../src/modules/user/user.model.js";
import { getMongoUri } from "../src/config/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

async function main() {
  await mongoose.connect(getMongoUri(), { serverSelectionTimeoutMS: 8000 });

  const email = process.env.SEED_ADMIN_EMAIL || "admin@example.com";
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const name = process.env.SEED_ADMIN_NAME || "Administrator";

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`User ${email} already exists. Skipping seed.`);
    process.exit(0);
  }

  await User.create({
    name,
    email,
    password,
    role: "admin",
    isActive: true,
  });

  console.log(`Admin user created: ${email}`);
  console.log("Sign in and change the password immediately in production.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
