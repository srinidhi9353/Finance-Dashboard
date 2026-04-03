import mongoose from "mongoose";

/**
 * Normalizes MONGODB_URI and appends database name `finance-dashboard` when none is set.
 * Examples:
 * - mongodb://localhost:27017/     → mongodb://localhost:27017/finance-dashboard
 * - mongodb://localhost:27017      → mongodb://localhost:27017/finance-dashboard
 * - mongodb://localhost:27017/mydb → unchanged (already has a DB name)
 */
export function getMongoUri() {
  const raw = process.env.MONGODB_URI?.trim();
  if (!raw) {
    throw new Error("MONGODB_URI is not set in backend/.env");
  }

  const [pathPart, ...queryParts] = raw.split("?");
  const query = queryParts.length ? `?${queryParts.join("?")}` : "";

  const noTrailingSlashes = pathPart.replace(/\/+$/, "");
  const withoutProtocol = noTrailingSlashes.replace(/^mongodb(\+srv)?:\/\//, "");
  const slashIdx = withoutProtocol.indexOf("/");

  if (slashIdx !== -1) {
    const dbName = withoutProtocol.slice(slashIdx + 1).replace(/\/+$/, "");
    if (dbName.length > 0) {
      return raw;
    }
  }

  return `${noTrailingSlashes}/finance-dashboard${query}`;
}

const connectDB = async () => {
  const uri = getMongoUri();

  const connectionInstance = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });

  console.log(
    `\n MongoDB connected. Host: ${connectionInstance.connection.host}`
  );
};

export default connectDB;
