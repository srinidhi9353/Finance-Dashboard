import { User } from "../modules/user/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";

function extractBearerToken(headerValue) {
  if (!headerValue || typeof headerValue !== "string") return null;
  const [scheme, ...rest] = headerValue.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== "bearer" || rest.length === 0) {
    return null;
  }
  return rest.join(" ");
}

export const verifyJWT = asyncHandler(async (req, _, next) => {
  const token =
    extractBearerToken(req.header("Authorization")) ||
    extractBearerToken(req.header("authorization"));

  if (!token) {
    throw new ApiError(401, "Unauthorized access");
  }

  let decodedToken;
  try {
    decodedToken = verifyAccessToken(token);
  } catch (err) {
    const name = err?.name;
    if (name === "TokenExpiredError") {
      throw new ApiError(401, "Access token expired");
    }
    if (name === "JsonWebTokenError") {
      throw new ApiError(401, "Invalid access token");
    }
    throw new ApiError(401, err?.message || "Invalid access token");
  }

  const userId = decodedToken?._id;
  if (!userId) {
    throw new ApiError(401, "Invalid access token payload");
  }

  const user = await User.findById(userId).select("-password -refreshToken");

  if (!user) {
    throw new ApiError(401, "Invalid access token");
  }

  if (!user.isActive) {
    throw new ApiError(403, "User account is disabled");
  }

  req.user = user;
  next();
});
