import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { recordService } from "./record.service.js";

const createRecord = asyncHandler(async (req, res, _next) => {
  const record = await recordService.createRecord(req.body, req.user._id);

  return res
    .status(201)
    .json(new ApiResponse(201, record, "Record created successfully"));
});

const getRecords = asyncHandler(async (req, res, _next) => {
  const { type, category, startDate, endDate, page, limit } =
    req.validatedQuery ?? req.query;

  const result = await recordService.getRecords(
    { type, category, startDate, endDate },
    { page, limit }
  );

  return res
    .status(200)
    .json(new ApiResponse(200, result, "Records fetched successfully"));
});

const updateRecord = asyncHandler(async (req, res, _next) => {
  const { recordId } = req.validatedParams ?? req.params;

  const record = await recordService.updateRecord(recordId, req.body);

  return res
    .status(200)
    .json(new ApiResponse(200, record, "Record updated successfully"));
});

const deleteRecord = asyncHandler(async (req, res, _next) => {
  const { recordId } = req.validatedParams ?? req.params;
  await recordService.deleteRecord(recordId);

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Record deleted successfully"));
});

export { createRecord, getRecords, updateRecord, deleteRecord };
