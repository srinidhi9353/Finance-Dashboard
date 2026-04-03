import { User } from "./user.model.js";
import { ApiError } from "../../utils/ApiError.js";

class UserService {
  async registerUser({ name, email, password, role = "viewer" }) {
    const existedUser = await User.findOne({ email });

    if (existedUser) {
      throw new ApiError(409, "User with email already exists");
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken");

    if (!createdUser) {
      throw new ApiError(500, "Something went wrong while registering the user");
    }

    return createdUser;
  }

  async createUserByAdmin({ name, email, password, role }) {
    return this.registerUser({ name, email, password, role });
  }

  async loginUser({ email, password }) {
    const user = await User.findOne({ email });

    if (!user) {
      throw new ApiError(404, "User does not exist");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid user credentials");
    }

    if (!user.isActive) {
      throw new ApiError(403, "User account is disabled. Contact admin.");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

    return { user: loggedInUser, accessToken, refreshToken };
  }

  async getAllUsers() {
    return User.find().select("-password -refreshToken").sort("-createdAt");
  }

  async toggleUserStatus(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    return User.findById(userId).select("-password -refreshToken");
  }
}

export const userService = new UserService();
