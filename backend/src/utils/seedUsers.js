import { User } from "../modules/user/user.model.js";

const defaults = [
  {
    name: "Admin",
    email: "admin@gmail.com",
    password: "Admin@123",
    role: "admin",
  },
  {
    name: "Analyst",
    email: "analyst@gmail.com",
    password: "Analyst@123",
    role: "analyst",
  },
];

/**
 * Ensures demo admin + analyst exist (idempotent). Passwords are hashed by User model pre-save.
 * Override via env: SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, etc. (optional future extension).
 */
export async function seedDefaultUsers() {
  if (process.env.SKIP_SEED === "true") {
    console.log(" SKIP_SEED=true — skipping default user seed.");
    return;
  }

  for (const u of defaults) {
    const existing = await User.findOne({ email: u.email });
    if (existing) continue;

    await User.create({
      name: u.name,
      email: u.email,
      password: u.password,
      role: u.role,
      isActive: true,
    });

    console.log(` Seeded user: ${u.email} (${u.role})`);
  }
}
