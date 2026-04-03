import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { dashboardService } from "./dashboard.service.js";

const getDashboard = asyncHandler(async (req, res, _next) => {
  const data = await dashboardService.getDashboard(req.user);

  return res
    .status(200)
    .json(new ApiResponse(200, data, "Dashboard data fetched successfully"));
});

export { getDashboard };
