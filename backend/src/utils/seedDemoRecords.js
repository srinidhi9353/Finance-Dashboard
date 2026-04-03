import { Record } from "../modules/record/record.model.js";
import { User } from "../modules/user/user.model.js";

function atMonth(year, monthIndex, day) {
  return new Date(year, monthIndex, day, 12, 0, 0, 0);
}

/**
 * Inserts sample income/expense rows for dashboards (idempotent: only if `records` collection is empty).
 */
export async function seedDemoRecords() {
  if (process.env.SKIP_SEED === "true") {
    return;
  }

  const count = await Record.countDocuments();
  if (count > 0) {
    console.log(
      " Financial records already exist — skipping demo data (clear `records` to re-seed)."
    );
    return;
  }

  const admin = await User.findOne({ email: "admin@gmail.com" });
  const analyst = await User.findOne({ email: "analyst@gmail.com" });
  const createdBy = admin?._id ?? analyst?._id;

  if (!createdBy) {
    console.log(
      " No seeded admin/analyst user — run user seed first; skipping demo records."
    );
    return;
  }

  const y = new Date().getFullYear();
  const m = new Date().getMonth();

  const rows = [
    // Recent month
    { amount: 9200, type: "income", category: "Salary", date: atMonth(y, m, 1), note: "Payroll" },
    { amount: 1800, type: "expense", category: "Rent", date: atMonth(y, m, 3), note: "Apartment" },
    { amount: 420, type: "expense", category: "Utilities", date: atMonth(y, m, 5), note: "Electric + water" },
    { amount: 280, type: "expense", category: "Groceries", date: atMonth(y, m, 8), note: "" },
    { amount: 650, type: "income", category: "Freelance", date: atMonth(y, m, 12), note: "Side project" },
    { amount: 95, type: "expense", category: "Transport", date: atMonth(y, m, 15), note: "Fuel" },
    // Previous month
    { amount: 9000, type: "income", category: "Salary", date: atMonth(y, m - 1, 1), note: "Payroll" },
    { amount: 1800, type: "expense", category: "Rent", date: atMonth(y, m - 1, 3), note: "" },
    { amount: 510, type: "expense", category: "Groceries", date: atMonth(y, m - 1, 10), note: "" },
    { amount: 1200, type: "expense", category: "Healthcare", date: atMonth(y, m - 1, 18), note: "Insurance" },
    { amount: 400, type: "income", category: "Interest", date: atMonth(y, m - 1, 25), note: "Savings" },
    // Two months ago
    { amount: 9000, type: "income", category: "Salary", date: atMonth(y, m - 2, 1), note: "" },
    { amount: 1750, type: "expense", category: "Rent", date: atMonth(y, m - 2, 3), note: "" },
    { amount: 2200, type: "expense", category: "Equipment", date: atMonth(y, m - 2, 7), note: "Laptop" },
    { amount: 350, type: "expense", category: "Software", date: atMonth(y, m - 2, 14), note: "Subscriptions" },
    { amount: 800, type: "income", category: "Freelance", date: atMonth(y, m - 2, 20), note: "" },
  ].map((r) => ({ ...r, createdBy }));

  await Record.insertMany(rows);
  console.log(` Seeded ${rows.length} demo financial records (admin/analyst dashboards).`);
}
