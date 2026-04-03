import "./env.js";
import connectDB from "./config/db.js";
import { app, API_VERSION } from "./app.js";
import { seedDefaultUsers } from "./utils/seedUsers.js";
import { seedDemoRecords } from "./utils/seedDemoRecords.js";

const port = Number(process.env.PORT) || 8000;

connectDB()
  .then(async () => {
    await seedDefaultUsers();
    await seedDemoRecords();
    app.listen(port, () => {
      console.log(
        `\n Server is running at http://localhost:${port} (API /api/${API_VERSION})`
      );
    });
  })
  .catch((err) => {
    console.error("\n Server failed to start:", err.message);
    if (String(err.message || "").includes("MONGODB") || String(err.message || "").includes("connect")) {
      console.error(
        " Check MongoDB is running and MONGODB_URI in backend/.env is correct.\n"
      );
    }
    process.exit(1);
  });
