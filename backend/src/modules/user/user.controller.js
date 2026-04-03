import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { userService } from "./user.service.js";

const registerUser = asyncHandler(async (req, res, _next) => {
  const { name, email, password } = req.body;

  const user = await userService.registerUser({
    name,
    email,
    password,
    role: "viewer",
  });

  return res
    .status(201)
    .json(new ApiResponse(201, user, "User registered successfully"));
});

const loginUser = asyncHandler(async (req, res, _next) => {
  const { email, password } = req.body;

  const { user, accessToken, refreshToken } = await userService.loginUser({
    email,
    password,
  });

  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user, accessToken, refreshToken },
        "User logged in successfully"
      )
    );
});

const createUser = asyncHandler(async (req, res, _next) => {
  const { name, email, password, role } = req.body;

  const user = await userService.createUserByAdmin({
    name,
    email,
    password,
    role,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, user, "User created successfully"));
});

const getAllUsers = asyncHandler(async (req, res, _next) => {
  const users = await userService.getAllUsers();

  return res
    .status(200)
    .json(new ApiResponse(200, users, "Users fetched successfully"));
});

const toggleUserStatus = asyncHandler(async (req, res, _next) => {
  const { userId } = req.validatedParams ?? req.params;

  if (userId === req.user._id.toString()) {
    throw new ApiError(400, "You cannot change your own account status");
  }

  const user = await userService.toggleUserStatus(userId);

  return res
    .status(200)
    .json(new ApiResponse(200, user, "User status toggled successfully"));
});

const getCurrentUser = asyncHandler(async (req, res, _next) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

export {
  registerUser,
  loginUser,
  createUser,
  getAllUsers,
  toggleUserStatus,
  getCurrentUser,
};
