import { Record } from "./record.model.js";
import { ApiError } from "../../utils/ApiError.js";

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

class RecordService {
  async createRecord(recordData, userId) {
    const { createdBy: _ignored, ...safe } = recordData;

    const record = await Record.create({
      ...safe,
      createdBy: userId,
    });

    if (!record) {
      throw new ApiError(500, "Failed to create financial record");
    }

    return record;
  }

  async getRecords(filters = {}, options = {}) {
    const { type, category, startDate, endDate } = filters;
    let page = Number(options.page) || 1;
    let limit = Number(options.limit) || 10;
    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 100) limit = 100;

    const query = {};
    if (type) query.type = type;
    if (category && String(category).trim()) {
      query.category = new RegExp(escapeRegExp(category.trim()), "i");
    }
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const records = await Record.find(query)
      .populate("createdBy", "name email")
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Record.countDocuments(query);
    const totalPages = limit > 0 ? Math.ceil(total / limit) : 0;

    return {
      records,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async updateRecord(recordId, updateData) {
    const { createdBy: _c, ...safe } = updateData;

    const record = await Record.findByIdAndUpdate(recordId, safe, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "name email");

    if (!record) {
      throw new ApiError(404, "Record not found");
    }

    return record;
  }

  async deleteRecord(recordId) {
    const record = await Record.findByIdAndDelete(recordId);
    if (!record) {
      throw new ApiError(404, "Record not found");
    }
    return record;
  }
}

export const recordService = new RecordService();
