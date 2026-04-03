import express from "express";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

const API_VERSION = process.env.API_VERSION || "v1";
const morganFormat = process.env.LOG_LEVEL || "dev";

const corsOrigin =
  process.env.CORS_ORIGIN === "*" || !process.env.CORS_ORIGIN
    ? true
    : process.env.CORS_ORIGIN.split(",").map((o) => o.trim());

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(morgan(morganFormat));
app.use(helmet());

// Routes import
import userRouter from "./modules/user/user.routes.js";
import recordRouter from "./modules/record/record.routes.js";
import dashboardRouter from "./modules/dashboard/dashboard.routes.js";

// Routes declaration
app.use(`/api/${API_VERSION}/users`, userRouter);
// Alias: POST /api/auth/login & /api/auth/register (same handlers as /api/v1/users/...)
app.use("/api/auth", userRouter);
app.use(`/api/${API_VERSION}/records`, recordRouter);
app.use(`/api/${API_VERSION}/dashboard`, dashboardRouter);

// Global Error Handler
app.use(errorHandler);

export { app, API_VERSION };
